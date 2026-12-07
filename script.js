const fmt = new Intl.NumberFormat("fr-FR", {minimumFractionDigits: 2, maximumFractionDigits: 2});
const money = x => fmt.format(Math.abs(x) < 0.005 ? 0 : x);   // évite « -0,00 »
const $ = id => document.getElementById(id);

function calculer() {
  const C0 = parseFloat($("c0").value);
  const taux = parseFloat($("t").value);
  const n = parseInt($("n").value, 10);
  const mode = document.querySelector('input[name="mode"]:checked').value;

  if (!(C0 > 0))            return erreur("Saisis un montant emprunté supérieur à 0.");
  if (!(taux >= 0))         return erreur("Saisis un taux supérieur ou égal à 0.");
  if (!(n >= 1 && n <= 100)) return erreur("La durée doit être un nombre entier d’années entre 1 et 100.");
  erreur("");

  const i = taux / 100;
  // Annuité constante : a = C0 × i / (1 − (1 + i)^−n)   (si i = 0 : C0 / n)
  const a = i === 0 ? C0 / n : C0 * i / (1 - Math.pow(1 + i, -n));

  const lignes = [];
  let capital = C0, totalInterets = 0, totalAnnuites = 0;
  for (let k = 1; k <= n; k++) {
    const interet = capital * i;                       // intérêt = taux × capital restant dû
    const amort = mode === "constante" ? a - interet : C0 / n;
    const annuite = interet + amort;                   // annuité = intérêt + amortissement
    const fin = capital - amort;
    lignes.push({k, debut: capital, interet, amort, annuite, fin});
    totalInterets += interet;
    totalAnnuites += annuite;
    capital = fin;
  }

  $("lib").textContent = mode === "constante" ? "Annuité constante" : "Première annuité";
  $("ann").textContent = money(lignes[0].annuite) + " DT";
  $("note").textContent = mode === "constante"
    ? "Même somme chaque année : la part d’intérêt baisse, l’amortissement augmente."
    : "Amortissement fixe de " + money(C0 / n) + " DT : l’annuité diminue chaque année.";
  $("ti").textContent = money(totalInterets) + " DT";
  $("tr").textContent = money(totalAnnuites) + " DT";

  $("tb").innerHTML = lignes.map(l =>
    "<tr><td>" + l.k + "</td><td>" + money(l.debut) + "</td><td>" + money(l.interet) +
    "</td><td>" + money(l.amort) + "</td><td>" + money(l.annuite) + "</td><td>" + money(l.fin) + "</td></tr>"
  ).join("");

  const juste = Math.abs(capital) < 0.005;
  $("chk").className = "check " + (juste ? "ok" : "bad");
  $("chk").textContent = juste
    ? "Contrôle : capital restant dû à la fin = 0,00 DT ✓"
    : "Contrôle : capital restant dû à la fin = " + money(capital) + " DT (erreur de calcul)";

  $("res").hidden = false;
  $("tab").hidden = false;
}

function erreur(msg) { $("err").textContent = msg; }

$("f").addEventListener("submit", e => { e.preventDefault(); calculer(); });
calculer();   // affiche un premier résultat avec les valeurs par défaut
