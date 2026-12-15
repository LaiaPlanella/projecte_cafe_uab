# ☕ Circular Cafè UAB

**El teu cafè té una segona vida a l'hort de la UAB**

Repositori oficial i prototip funcional del projecte **Circular Cafè UAB**, desenvolupat dins l'assignatura de *Gestió de Projectes* (GCIS, Universitat Autònoma de Barcelona).

## 1. Informació General

* **Enfocament territorial:** Campus UAB (Bellaterra i Campus de Sabadell)

* **Àmbit temàtic:** Economia circular, gestió de residus orgànics, bioeconomia i *Smart Campus*

* **Grup:** Grup 3

* **Autoria:**

  * Clara Herraez Rodríguez

  * Lucía López Soto

  * Laia Planella Colomeda

  * Júlia Sicart Alomar

* **Professorat:** Dario Cottafava

## 2. Descripció del Projecte

Cada dia, les cafeteries de la UAB generen un elevat volum de marro de cafè (\~4 kg diaris per cafeteria) que habitualment acaba a l'abocador o a la incineradora, generant emissions de metà i $\text{CO}_2$. Paral·lelament, els **Horts de la UAB** requereixen aportacions constants de matèria orgànica per millorar la qualitat del sòl.

**Circular Cafè UAB** proposa un circuit tancat i de proximitat dins el mateix campus:

1. **Separació en origen:** Instal·lació de cubells hermètics de 20 L a les barres de les cafeteries adherides i formació al personal.

2. **Ruta de recollida i pesatge:** Recollida setmanal gestionada amb voluntariat i registre digital dels quilos aportats.

3. **Compromís i valorització:** Transformació del marro en compost als Horts de la UAB i derivació d'una fracció al **CircuLab** per a la recerca en nous biomaterials, substrats per a bolets i altres aplicacions circulars.

4. **Gamificació i transparència:** Competició interfacultats amb rànquing en temps real, podi, premis en projectes de sostenibilitat i descomptes per a la comunitat universitària.

## 3. Resultats i Lliurables Completats

### A. Plataforma Web Interactiva (`index.html`, `style.css`, `app.js`)

S'ha desenvolupat una aplicació web *frontend* (HTML5, CSS3 i JavaScript *vanilla* amb mapes interactius via **Leaflet** i persistència simulada amb `localStorage`) estructurada en **tres vistes diferenciades per rols**:

1. **Pantalla 1 — Projecte i Impacte (Vista Pública):**

   * **Panell d'impacte en temps real:** Quilos de marro recollits, emissions de $\text{CO}_2\text{e}$ evitades (amb selector de factor d'emissió: $1,1$, $0,7$ o $0,6\text{ kg }\text{CO}_2\text{e}/\text{kg}$), compost estimat generat i barra de progrés cap a l'objectiu pilot de $400\text{ kg}$.

   * **Mapa interactiu del campus:** Geolocalització de les 10 cafeteries i punts de restauració de Bellaterra i Sabadell amb detall de les aportacions de cada centre.

   * **Rànquing i Podi:** Classificació en directe per facultats fins al tancament de la competició (30 de juny de 2027).

   * **Divulgació i CircuLab:** Explicació del procés circular, línies de recerca de biomaterials, taula de premis/descomptes i formulari per concertar visites al CircuLab.

2. **Pantalla 2 — Entrada de dades (Personal de Cafeteria):**

   * Accés restringit per a cadascuna de les 10 cafeteries participants.

   * Formulari ràpid de registre de recollides (data, kg, observacions), resum de posició al rànquing, protocol operatiu i històric d'entregues pròpies.

3. **Pantalla 3 — Administració (Equip Gestor):**

   * Taula resum de l'estat operatiu de totes les cafeteries i compost estimat.

   * Control i auditoria de tots els registres d'entrada (amb filtre per facultat i opció d'eliminar entrades errònies).

   * Exportació de totes les dades en format **CSV** i opció de restabliment de dades de demostració.

   * Gestió de les sol·licituds de visita al CircuLab rebudes des del formulari públic.

### B. Memòria Tècnica i Pla de Gestió (`Clara_Lucía_Laia_Júlia_Memòria_Café_UAB`)

Documentació completa de l'abast, viabilitat i planificació del pilot de 4 setmanes (30 dies laborals incloent preparació i avaluació):

* **Planificació i Camí Crític (PERT / Gantt):** Seqüenciació de 9 tasques clau i assignació de responsabilitats mitjançant **Matriu RACI**.

* **Pressupost i Anàlisi Cost-Benefici:** Inversió inicial ajustada a **350 €** en material reutilitzable (cubells hermètics, bàscules digitals, cartelleria, compostera modular i EPIs), assolint un cost de $0,88\text{ €}/\text{kg}$ de marro desviat i fins a $440\text{ kg}$ de $\text{CO}_2\text{e}$ evitats.

* **Gestió de Riscos i Stakeholders:** Matriu de probabilitat/impacte amb mesures preventives i mapa Poder-Interès dels agents del campus.

* **Teoria del Canvi:** Definició d'*inputs*, activitats, *outputs*, *outcomes* i impactes directes, indirectes i induïts.

## 4. Estructura del Repositori

```
projecte_cafe_uab/
├── index.html      # Estructura de les 3 pantalles (Pública, Cafeteria i Administració) i modal d'accés
├── style.css       # Full d'estils responsiu amb identitat visual UAB
├── app.js          # Lògica d'autenticació per rols, càlculs d'impacte, mapa Leaflet i gestió de dades
├── MEMÒRIA.pdf     # Memòria completa del projecte de Gestió de Projectes (GCIS, UAB)
└── README.md       # Documentació general del repositori

```

## 5. Ús i Credencials de Prova (Demostració Web)

Per provar la web en local només cal obrir el fitxer `index.html` en qualsevol navegador web modern (amb connexió a Internet per carregar la capa del mapa Leaflet).

Al botó **"Inicia sessió"** de la barra superior es poden utilitzar els següents perfils de prova:

| Rol | Usuari | Contrasenya | Accés | 
| ----- | ----- | ----- | ----- | 
| **Administració** | `admin` | `admin123` | Panell de gestió, auditoria, CSV i visites | 
| **Estudiant / Usuari** | `estudiant` | `uab123` | Vista pública amb sessió iniciada | 
| **Cafeteria (Enginyeria)** | `enginyeria` | `enginyeria123` | Registre de quilos de l'Escola d'Enginyeria | 
| **Cafeteria (Altres)** | `<usuari>` | `<usuari>123` | `rectorat`, `placa`, `medicina`, `lletres`, `socials`, `biociencies`, `veterinaria`, `comunicacio`, `sabadell` | 