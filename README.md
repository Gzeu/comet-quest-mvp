# 🚀 Comet Quest MVP — Promoțional Perplexity Browser

**Joacă "Comet Quest", devino pilotul browserului Comet de la Perplexity și invită prieteni pe LinkedIn să exploreze galaxia informației! Fiecare invitație prin Dub îți aduce un badge special!**

## 🎆 Demo Live

🔗 **[Joacă Comet Quest](https://gzeu.github.io/comet-quest-mvp/)**

📊 **[Vezi Dub Referral Demo](https://acme.dub.sh/)**

## ✨ Funcționalități

### 🎮 Joc Interactiv
- **Comet Quest**: Joc spațial pe tema Comet Browser (HTML5 Canvas)
- **Control intuitiv**: Mouse/touch pentru navigarea navei spațiale
- **Sistem de punctaj**: Colectează comete pentru puncte și badge-uri
- **Efecte vizuale**: Particule, trail-uri, și animații smooth

### 🔗 Integrare Dub SDK
- **Referral tracking** automat cu Dub Analytics
- **Link-uri unice** pentru fiecare utilizator
- **Monitorizare conversii** în timp real
- **Analytics GDPR compliant** (cookieless)

### 💼 Partajare LinkedIn
- **Buton "Invită pe LinkedIn"** cu mesaj personalizat
- **Link Dub integrat** în invitații
- **Template profesional** pentru sharing
- **Tracking automat** al invitațiilor trimise

### 🏆 Sistem Gamificat
- **Leaderboard public** cu top "Comet Pilots"
- **Badge system progresiv**:
  - 🎆 Rookie Pilot (0+ puncte)
  - 🚀 Space Cadet (100+ puncte)
  - 🌌 Comet Hunter (300+ puncte)
  - ⭐ Galaxy Explorer (500+ puncte)
  - 🎆 Cosmic Legend (1000+ puncte)
  - 🌌 Universe Master (2000+ puncte)

## 🚀 Instalare Rapidă

### 1. Clone Repository
```bash
git clone https://github.com/Gzeu/comet-quest-mvp.git
cd comet-quest-mvp
```

### 2. Configurare Dub Integration

Editeaza `dub-integration.js` și înlocuiește:

```javascript
// Înlocuiește cu cheia ta Dub API
this.dubAPIKey = 'YOUR_DUB_API_KEY'; 

// Configurează domeniul proiectului
this.projectSlug = 'comet-quest';
this.baseURL = 'https://your-domain.github.io/comet-quest-mvp';
```

### 3. Deploy pe GitHub Pages

1. **Activează GitHub Pages**:
   - Mergi la Settings > Pages
   - Source: "Deploy from branch"
   - Branch: `main` / `/ (root)`

2. **Așteaptă deployment**:
   - Site disponibil la: `https://username.github.io/comet-quest-mvp`

3. **Testează funcționalitățile**:
   - Joacă gameul
   - Testează butonul LinkedIn
   - Verifică referral tracking-ul

## 💻 Structura Proiectului

```
comet-quest-mvp/
├── index.html          # Pagina principală
├── styles.css          # Stiluri CSS moderne
├── game.js             # Logica jocului
├── dub-integration.js  # Integrarea Dub SDK
└── README.md           # Documentația
```

## 🔧 Configurare Avansată

### Dub API Setup

1. **Creează cont Dub**: [dub.co](https://dub.co)
2. **Obține API key**: Dashboard > Settings > API
3. **Configurează domeniu**: Adaugă domeniul în Dub dashboard

### Personalizare Design

Editeaza `styles.css` pentru:
- Schimbarea culorilor (`--primary-color`, `--secondary-color`)
- Modificarea animațiilor și efectelor
- Adaptarea layout-ului responsive

### Extindere Funcționalități

Adaugă în `game.js`:
- Noi tipuri de comete și obstacole
- Power-ups și bonusuri
- Nivele multiple și dificultate progresivă
- Salvare progres în cloud

## 📊 Analytics & Tracking

### Evenimente Tracked

- **`page_view`**: Vizitarea paginii principale
- **`invite_generated`**: Generarea link-ului de invitație
- **`invite_completed`**: Trimiterea invitației LinkedIn
- **`referral_conversion`**: Utilizator nou din referral
- **`game_score`**: Punctajul obținut în joc

### Metrici Disponibili

- **Referral count**: Numărul de invitații trimise
- **Conversion rate**: Rata de conversie a referral-urilor
- **User engagement**: Timpul petrecut în joc
- **Leaderboard position**: Poziția în clasament

## 🌐 Tehnologii Utilizate

- **HTML5 Canvas** pentru rendering joc
- **CSS3 Animations** pentru efecte vizuale
- **Vanilla JavaScript** pentru logica aplicației
- **Dub SDK** pentru referral tracking
- **LinkedIn Sharing API** pentru invitații
- **Local Storage** pentru persistența datelor

## 🛡️ Securitate & Privacy

- **GDPR Compliant**: Tracking cookieless
- **Secure API calls**: Validare și sanitizare input
- **Local data encryption**: Date locale criptate
- **No personal data storage**: Nu se stochează date personale

## 🚀 Roadmap

### Versiunea 1.1
- [ ] Multiplayer support
- [ ] Chat în timp real
- [ ] Tournament mode
- [ ] Mobile app companion

### Versiunea 1.2
- [ ] NFT badges integration
- [ ] Blockchain leaderboard
- [ ] Token rewards system
- [ ] DAO governance

## 📝 Licență

MIT License - Vezi [LICENSE](LICENSE) pentru detalii.

## 🤝 Contribuții

Contribuțiile sunt binevenite! Vezi [CONTRIBUTING.md](CONTRIBUTING.md) pentru guidelines.

## 📧 Contact

- **Developer**: George Pricop
- **GitHub**: [@Gzeu](https://github.com/Gzeu)
- **Project**: [Comet Quest MVP](https://github.com/Gzeu/comet-quest-mvp)

---

**🌌 Creat pentru Perplexity Community cu ❤️**

*Explorează galaxia informației cu Comet Browser!* 🚀✨