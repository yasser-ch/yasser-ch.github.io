/* Cyber briefs : une entrée par brief publié sur LinkedIn (la plus récente en premier).
   Pour en ajouter un : copier une entrée ci-dessous, adapter, enregistrer, git push.
   type : "interactive" ou "carousel" · href : page ou PDF · post : URL du post LinkedIn (optionnel) */
window.CYBER_BRIEFS = [
  {
    id: "nemesiis",
    date: "2026-12-14",
    type: "interactive",
    thumb: "briefs/thumbs/nemesiis.jpg",
    href: "nemesiis.html",
    post: "",
    title: {
      fr: "NemesIIS : une requête, du code sur IIS, et des clés ASP.NET volées",
      en: "NemesIIS: one request, code on IIS, and stolen ASP.NET keys"
    },
    summary: {
      fr: "CVE-2026-142748 dans ASP.NET classique sur IIS : exécution de code sans authentification, exploitée dès le patch. Le correctif ne change pas les machineKey que les attaquants cherchent. Page interactive avec la vue logs IIS pour un SOC.",
      en: "CVE-2026-142748 in classic ASP.NET on IIS: unauthenticated code execution, exploited right after the patch. The update does not change the machine keys attackers hunt for. Interactive page with an IIS log view for SOC analysts."
    },
    tags: ["IIS", "ASP.NET", "CVE-2026-142748", "SOC", "machineKey"]
  },

  {
    id: "pqc",
    date: "2026-12-02",
    type: "carousel",
    thumb: "briefs/thumbs/pqc.jpg",
    href: "briefs/pqc-2026-12.pdf",
    post: "",
    title: { fr: "L'IA a-t-elle cassé la crypto post-quantique ?", en: "Did AI just break post-quantum crypto?" },
    summary: {
      fr: "Anthropic publie un algorithme quantique théorique contre les réseaux euclidiens derrière ML-KEM et ML-DSA. Ce qui s'est passé, pourquoi c'est « galactique », et la vraie échéance : RSA et ECC dépréciés après 2030 (NIST IR 8547).",
      en: "Anthropic publishes a theoretical quantum algorithm against the lattices behind ML-KEM and ML-DSA. What happened, why it is \"galactic\", and the real deadline: RSA and ECC deprecated after 2030 (NIST IR 8547)."
    },
    tags: ["PQC", "ML-KEM", "ML-DSA", "NIST IR 8547", "Crypto-agility"]
  },
  {
    id: "php2shell",
    date: "2026-11-14",
    type: "interactive",
    thumb: "briefs/thumbs/php2shell.jpg",
    href: "php2shell.html",
    post: "",
    title: { fr: "PHP2Shell : deux failles critiques dans PHP", en: "PHP2Shell: two critical bugs in PHP itself" },
    summary: {
      fr: "CVE-2026-109618 et CVE-2026-109619 : exécution de code à distance sans authentification. Explication interactive en une page, vue technique, vérificateur de version et correctifs.",
      en: "CVE-2026-109618 and CVE-2026-109619: unauthenticated remote code execution. One-screen interactive explainer, technical view, version checker and fixes."
    },
    tags: ["PHP", "RCE", "CVE-2026-109618", "CVE-2026-109619", "CISA KEV"]
  }
];
