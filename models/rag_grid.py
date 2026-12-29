"""Mede o efeito do tamanho do trecho e do método de busca em um RAG, com os divisores de texto do LangChain."""
import json
import math
import re
from collections import Counter
from pathlib import Path

import yaml
from langchain_core.documents import Document
from langchain_core.retrievers import BaseRetriever
from langchain_text_splitters import RecursiveCharacterTextSplitter

HERE = Path(__file__).parent
STOP = set("a an the of to in on for is are do does i my we our you your it be can how what when who which much many and or if at by with from per".split())


def words(text):
    return [w[:-1] if len(w) > 4 and w.endswith("s") else w for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOP]


def trigrams(text):
    t = f" {' '.join(words(text))} "
    return [t[i:i + 3] for i in range(len(t) - 2)]


class BM25(BaseRetriever):
    docs: list
    tok: object
    k: int = 5

    def model_post_init(self, _):
        self._c = [Counter(self.tok(d.page_content)) for d in self.docs]
        self._len = [sum(c.values()) for c in self._c]
        self._df = Counter(t for c in self._c for t in c)
        self._avg = sum(self._len) / len(self._len)

    def rank(self, query):
        n, out = len(self.docs), []
        for i, c in enumerate(self._c):
            z = sum(math.log(1 + (n - self._df[t] + .5) / (self._df[t] + .5)) * c[t] * 2.2 / (c[t] + 1.2 * (.25 + .75 * self._len[i] / self._avg)) for t in set(self.tok(query)) if t in c)
            out.append((z, i))
        return [i for z, i in sorted(out, key=lambda p: (-p[0], p[1])) if z > 0]

    def _get_relevant_documents(self, query, *, run_manager=None):
        return [self.docs[i] for i in self.rank(query)[: self.k]]


class Fusion(BaseRetriever):
    parts: list
    k: int = 5

    def _get_relevant_documents(self, query, *, run_manager=None):
        score = Counter()
        for r in self.parts:
            for pos, i in enumerate(r.rank(query)):
                score[i] += 1 / (60 + pos)
        return [self.parts[0].docs[i] for i, _ in score.most_common(self.k)]


def slug(t):
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")


sections = []
for f in sorted((HERE / "rag/docs").rglob("*.md")):
    body = f.read_text(encoding="utf-8").split("---", 2)[2]
    for part in re.split(r"^## ", body, flags=re.M)[1:]:
        head, text = part.split("\n", 1)
        sections.append(Document(f"{head}\n{text.strip()}", metadata={"id": f"{f.stem}#{slug(head)}"}))
questions = [q for q in yaml.safe_load((HERE / "rag/questions.yaml").read_text(encoding="utf-8"))["questions"] if q.get("sections")]
known = {d.metadata["id"] for d in sections}
missing = {s for q in questions for s in q["sections"]} - known
assert not missing, missing

runs = []
for size in (80, 120, 180, 260, 400):
    split = RecursiveCharacterTextSplitter(chunk_size=size, chunk_overlap=size // 6)
    chunks = split.split_documents(sections)
    word, tri = BM25(docs=chunks, tok=words), BM25(docs=chunks, tok=trigrams)
    for name, ret in (("Palavras", word), ("Trigramas", tri), ("Fusão", Fusion(parts=[word, tri]))):
        rows = []
        for q in questions:
            got = ret.invoke(q["question"])
            rank = next((i + 1 for i, d in enumerate(got) if d.metadata["id"] in q["sections"]), None)
            text = " ".join(d.page_content for d in got[:3]).lower()
            rows.append({"rank": rank, "fact": all(str(x).lower() in text for x in q.get("facts", [])), "chars": sum(len(d.page_content) for d in got[:3])})
        runs.append({"size": size, "method": name, "chunks": len(chunks), "rows": [[r["rank"], int(r["fact"]), r["chars"]] for r in rows]})

out = {"sections": len(sections), "questions": [{"q": q["question"], "type": q["type"], "gold": q["sections"]} for q in questions], "runs": runs}
(HERE.parent / "data/rag_grid.json").write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
for r in runs:
    print(r["size"], r["method"], r["chunks"], "hit@3", round(sum(1 for x in r["rows"] if x[0] and x[0] <= 3) / len(questions), 3), "fato", round(sum(x[1] for x in r["rows"]) / len(questions), 3))
