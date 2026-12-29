"""Treina os modelos das demos e exporta pesos e dados de teste para data/.

Fraude, crédito e churn usam dados simulados, gerados aqui com semente fixa.
O diagnóstico de tumores e os dígitos usam conjuntos públicos reais do scikit-learn.
"""
import json
import sys
from pathlib import Path

import numpy as np
from sklearn.datasets import load_breast_cancer, load_digits
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, confusion_matrix, roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_val_predict, train_test_split
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

OUT = Path(__file__).parent.parent / "data"
SEED = 7


def save(name, obj):
    path = OUT / f"{name}.json"
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{name}: {path.stat().st_size // 1024} KB")


def sigmoid(z):
    return 1 / (1 + np.exp(-z))


def export_gbm(model, features):
    """Árvores em listas, com o valor médio de cada nó para explicar a previsão."""
    trees, values = [], []
    for est in model.estimators_[:, 0]:
        t = est.tree_
        v = t.value[:, 0, 0].copy()
        for i in range(t.node_count - 1, -1, -1):  # filhos vêm depois do pai
            left, right = t.children_left[i], t.children_right[i]
            if left >= 0:
                n = t.weighted_n_node_samples
                v[i] = (v[left] * n[left] + v[right] * n[right]) / n[i]
        nodes = []
        for i in range(t.node_count):
            if t.children_left[i] < 0:
                nodes.append([round(float(v[i]), 5)])
            else:
                nodes.append([int(t.feature[i]), round(float(t.threshold[i]), 5), int(t.children_left[i]), int(t.children_right[i])])
        trees.append(nodes)
        values.append([round(float(x), 5) for x in v])
    prior = model.init_.class_prior_[1]
    return {"features": features, "init": float(np.log(prior / (1 - prior))), "lr": model.learning_rate, "trees": trees, "vals": values}


def fit_gbm(name, X, y, features, extra, n_test, params):
    idx = np.arange(len(y))
    train, test = train_test_split(idx, test_size=0.3, stratify=y, random_state=SEED)
    model = GradientBoostingClassifier(random_state=SEED, **params).fit(X[train], y[train])
    p = model.predict_proba(X[test])[:, 1]
    keep = test[:n_test]
    save(name, {
        "model": export_gbm(model, features),
        "metrics": {"auc": roc_auc_score(y[test], p), "ap": average_precision_score(y[test], p), "train": len(train), "test": len(test), "rate": float(y.mean())},
        "importance": [round(float(v), 4) for v in model.feature_importances_],
        "X": X[keep].round(3).tolist(), "y": y[keep].tolist(),
        "check": [round(float(v), 6) for v in model.predict_proba(X[keep[:20]])[:, 1]],
        **{k: v[keep].tolist() for k, v in extra.items()},
    })


def fraud(rng):
    n = 40000
    amount = np.round(np.exp(rng.normal(4.6, 1.15, n)), 2)
    hour = np.clip(rng.normal(14.5, 4.8, n), 0, 23.9).round(1)
    age = np.round(rng.exponential(900, n)).clip(0, 5000)
    new_device = (rng.random(n) < 0.07).astype(float)
    new_payee = (rng.random(n) < 0.3).astype(float)
    ratio = np.round(np.exp(rng.normal(0, 0.75, n)), 2)
    tries = rng.poisson(0.35, n).astype(float)
    km = np.round(rng.exponential(18, n), 1)
    night = (hour < 6) | (hour > 22)
    z = (-6.9 + 0.35 * np.log(amount / 100) + 1.1 * night + 1.5 * (age < 60) + 1.3 * new_device + 0.9 * new_payee
         + 0.95 * np.log(ratio).clip(0) + 0.6 * tries + 0.012 * km.clip(0, 150) + 1.4 * new_device * new_payee + 1.3 * (age < 60) * (ratio > 2))
    y = (rng.random(n) < sigmoid(z)).astype(int)
    X = np.c_[amount, hour, age, new_device, new_payee, ratio, tries, km]
    names = ["Valor (R$)", "Hora do dia", "Idade da conta destino (dias)", "Aparelho novo", "Recebedor novo", "Valor ÷ média do cliente", "Tentativas em 10 min", "Distância do local usual (km)"]
    fit_gbm("fraude", X, y, names, {}, 6000, dict(n_estimators=70, max_depth=3, learning_rate=0.12, subsample=0.8))


def churn(rng):
    n = 16000
    months = rng.integers(1, 72, n).astype(float)
    use = rng.normal(0, 28, n).round(1)
    tickets = rng.poisson(1.1, n).astype(float)
    delay = (rng.random(n) < 0.22) * rng.integers(1, 45, n).astype(float)
    nps = np.clip(rng.normal(7.2, 2.1, n), 0, 10).round()
    users = np.clip(rng.lognormal(1.7, 0.8, n), 1, 120).round()
    annual = (rng.random(n) < 0.45).astype(float)
    value = np.round(users * rng.normal(82, 12, n).clip(40), 2)
    z = -1.75 - 0.022 * months - 0.034 * use + 0.3 * tickets + 0.032 * delay - 0.27 * (nps - 7) - 1.15 * annual + 0.7 * (use < -30) * (tickets > 1)
    y = (rng.random(n) < sigmoid(z)).astype(int)
    X = np.c_[months, use, tickets, delay, nps, users, annual]
    names = ["Meses de contrato", "Variação de uso (%)", "Chamados em 60 dias", "Dias de atraso", "Nota de satisfação", "Usuários ativos", "Plano anual"]
    fit_gbm("churn", X, y, names, {"value": value}, 2400, dict(n_estimators=60, max_depth=3, learning_rate=0.12, subsample=0.8))


def credit(rng):
    n = 24000
    region = rng.integers(0, 3, n)
    income = np.round(np.exp(rng.normal(8.35 - 0.16 * (region == 2), 0.5, n)))
    debt = np.clip(rng.beta(2.2, 4.2, n) * 100, 0, 95).round(1)
    late = rng.poisson(0.55, n).astype(float)
    use = np.clip(rng.beta(2, 2.6, n) * 100, 0, 100).round(1)
    inquiries = rng.poisson(1.4, n).astype(float)
    job = np.round(rng.exponential(46, n)).clip(0, 360)
    rel = np.round(rng.exponential(38, n)).clip(0, 300)
    X = np.c_[np.log(income), debt, late, use, inquiries, np.log1p(job), np.log1p(rel)]
    z = -2.35 - 0.62 * (X[:, 0] - 8.3) + 0.027 * (debt - 34) + 0.72 * late + 0.016 * (use - 43) + 0.17 * inquiries - 0.21 * (X[:, 5] - 3.2) - 0.16 * (X[:, 6] - 3)
    y = (rng.random(n) < sigmoid(z)).astype(int)
    train, test = train_test_split(np.arange(n), test_size=0.3, stratify=y, random_state=SEED)
    scaler = StandardScaler().fit(X[train])
    model = LogisticRegression().fit(scaler.transform(X[train]), y[train])
    p = model.predict_proba(scaler.transform(X[test]))[:, 1]
    keep = test[:4000]
    raw = np.c_[income, debt, late, use, inquiries, job, rel]
    save("credito", {
        "features": ["Renda mensal", "Renda comprometida", "Atrasos em 12 meses", "Uso do limite", "Consultas em 6 meses", "Meses no emprego", "Meses de relacionamento"],
        "mean": scaler.mean_.tolist(), "scale": scaler.scale_.tolist(), "coef": model.coef_[0].tolist(), "intercept": float(model.intercept_[0]),
        "metrics": {"auc": roc_auc_score(y[test], p), "train": len(train), "test": len(test), "rate": float(y.mean())},
        "X": raw[keep].tolist(), "y": y[keep].tolist(), "region": region[keep].tolist(),
    })


def cancer():
    d = load_breast_cancer()
    cols = ["worst radius", "worst texture", "worst smoothness", "worst compactness", "worst concavity", "worst concave points", "worst symmetry", "mean fractal dimension"]
    pt = ["Raio", "Textura", "Suavidade", "Compacidade", "Concavidade", "Pontos côncavos", "Simetria", "Dimensão fractal"]
    X = d.data[:, [list(d.feature_names).index(c) for c in cols]]
    y = (d.target == 0).astype(int)  # 1 = maligno
    pipe = make_pipeline(StandardScaler(), LogisticRegression(C=0.5))
    cv = StratifiedKFold(10, shuffle=True, random_state=SEED)
    oof = cross_val_predict(pipe, X, y, cv=cv, method="predict_proba")[:, 1]
    pipe.fit(X, y)
    sc, lr = pipe[0], pipe[1]
    Z = sc.transform(X)
    u, s_, vt = np.linalg.svd(Z, full_matrices=False)
    save("tumores", {"features": pt, "mean": sc.mean_.tolist(), "scale": sc.scale_.tolist(), "coef": lr.coef_[0].tolist(), "intercept": float(lr.intercept_[0]),
                     "auc": roc_auc_score(y, oof), "X": X.round(4).tolist(), "y": y.tolist(), "oof": oof.round(4).tolist(),
                     "pca": (Z @ vt[:2].T).round(3).tolist(), "var": (s_[:2] ** 2 / (s_ ** 2).sum()).tolist()})


def digits():
    d = load_digits()
    X, y = d.data / 16, d.target
    train, test = train_test_split(np.arange(len(y)), test_size=0.3, stratify=y, random_state=SEED)
    # Desloca as imagens de treino em um pixel, para aceitar desenhos fora do centro.
    imgs, labels = [X[train]], [y[train]]
    for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
        imgs.append(np.roll(X[train].reshape(-1, 8, 8), (dy, dx), axis=(1, 2)).reshape(-1, 64))
        labels.append(y[train])
    net = MLPClassifier((48, 24), max_iter=160, random_state=SEED, alpha=3e-3, early_stopping=True).fit(np.vstack(imgs), np.concatenate(labels))
    pred, proba = net.predict(X[test]), net.predict_proba(X[test])
    wrong = np.flatnonzero(pred != y[test])
    save("digitos", {"W": [w.round(4).tolist() for w in net.coefs_], "b": [b.round(4).tolist() for b in net.intercepts_], "acc": float((pred == y[test]).mean()),
                     "train": len(train), "test": len(test), "loss": [round(v, 4) for v in net.loss_curve_], "conf": confusion_matrix(y[test], pred).tolist(),
                     "samples": [{"x": (X[test][i] * 16).astype(int).tolist(), "y": int(y[test][i])} for i in [int(np.flatnonzero(y[test] == k)[2]) for k in range(10)]],
                     "wrong": [{"x": (X[test][i] * 16).astype(int).tolist(), "y": int(y[test][i]), "p": int(pred[i]), "c": round(float(proba[i].max()), 3)} for i in wrong[:16]], "nwrong": len(wrong)})


JOBS = {"fraude": lambda: fraud(np.random.default_rng(11)), "churn": lambda: churn(np.random.default_rng(12)),
        "credito": lambda: credit(np.random.default_rng(13)), "tumores": cancer, "digitos": digits}

if __name__ == "__main__":
    for job in sys.argv[1:] or JOBS:
        JOBS[job]()
