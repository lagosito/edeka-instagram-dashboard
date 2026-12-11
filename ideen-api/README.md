# edeka-ideen (Vercel-Dienst für den Knopf „Neue Ideen“)

Der Knopf im Dashboard ruft `https://edeka-ideen.vercel.app/api/ideen` auf. Der Dienst startet
`.github/workflows/ideen.yml` per workflow_dispatch; das Dashboard wartet, bis `data/social/ideen.json` neu ist.
Solange der Dienst nicht läuft, öffnet der Knopf wie bisher ein GitHub-Issue.

Einrichten (einmalig):
1. GitHub → Settings → Developer settings → Fine-grained token: nur Repo `lagosito/edeka-instagram-dashboard`,
   Permission „Actions: Read and write“.
2. Vercel → Add New Project → Repo `lagosito/edeka-instagram-dashboard` importieren, Projektname `edeka-ideen`,
   Root Directory `ideen-api`, Framework „Other“. Environment Variable `GITHUB_TOKEN` = Token aus Schritt 1. Deploy.
3. Test: `https://edeka-ideen.vercel.app/api/ideen` zeigt `{"bereit":true}`.
