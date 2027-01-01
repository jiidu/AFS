# AFS: Always Finnish Summertime
https://jiidu.github.io/afs/

*[In English](README.md) · Suomeksi*

**AFS** on lyhenne sanoista **Always Finnish Summertime** eli aina Suomen kesäaika: sama aika ympäri vuoden ilman kellojen siirtelyä.

![AFS-kello kesäisen järvimaiseman yllä](docs/screenshot.fi.webp)

## Miksi AFS?

Koska kellojen siirtely on turhaa.

Kellot siirretään kahdesti vuodessa. Se ei säästä mitään, mutta sotkee kaiken muun:

- **Ihmiset** nukkuvat huonosti vielä päiviä siirron jälkeen. Aamut tuntuvat väärältä, ja kalenterit, muistutukset ja kokousajat menevät helposti sekaisin.
- **Koirat ja muut kotieläimet** eivät tiedä mitään kesäajasta. Niiden päivä rakentuu rutiinien varaan: milloin syödään, milloin ulkoillaan ja milloin nukutaan. Kun ihmisten kello hyppää tunnilla, ruoka-ajat ja nukkumaanmeno siirtyvät yhtäkkiä, eikä eläin ymmärrä miksi.

EU päätti jo vuonna 2019, että kellojen siirtelystä luovutaan. Kellot kuitenkin siirtyvät yhä, koska jäsenmaat eivät ole päässeet sopuun siitä, kumpi aika jää voimaan.

AFS ei jää odottamaan. Se valitsee kesäajan ja pysyy siinä:

| | Suomen virallinen aika | AFS |
|---|---|---|
| Kesällä | UTC+3 (EEST) | UTC+3 |
| Talvella | UTC+2 (EET) | UTC+3, eli tunnin edellä |

## API: AFS omalle sivulle

`afs.js` on pieni JavaScript-kirjasto ilman riippuvuuksia. Lisää se sivullesi skriptinä:

```html
<script src="https://jiidu.github.io/afs/afs.js"></script>
```

### Valmis kello ilman omaa koodia

```html
<p>AFS nyt: <afs-time format="HH:mm"></afs-time></p>
<afs-time format="dddd D. MMMM [klo] HH.mm.ss"></afs-time>
```

`<afs-time>` päivittyy itsestään kerran sekunnissa. Ilman `format`-määritettä muoto on `HH:mm:ss`. Viikonpäivät ja kuukaudet saa englanniksi määritteellä `locale="en"`. Ilman sitä kieli otetaan sivun `lang`-määritteestä.

```html
<afs-time locale="en" format="dddd, D MMMM [at] HH:mm"></afs-time>
```

### JavaScript-rajapinta

| Kutsu | Palauttaa |
|---|---|
| `AFS.now()` | Olion, jossa on `time`, `date`, `iso`, `timestamp`, `parts`, `finland`, `aheadOfFinlandHours` ja `nextFinnishClockChange` |
| `AFS.format(aika, muoto, kieli)` | Ajan muotoiltuna merkkijonona AFS-ajassa. `kieli` on `"fi"` (oletus) tai `"en"`. |
| `AFS.toISOString(aika)` | Esimerkiksi `"2026-11-07T00:30:05.007+03:00"` |
| `AFS.parts(aika, kieli)` | `{ year, month, day, hours, minutes, seconds, weekday, weekdayName, monthName }` |
| `AFS.finlandOffsetHours(aika)` | Suomen virallisen ajan poikkeaman UTC:stä tunteina: `2` tai `3` |
| `AFS.nextFinnishClockChange(aika)` | Seuraavan Suomen kellojen siirron `Date`-oliona |
| `AFS.watch(callback)` | Kutsuu `callback(AFS.now())` joka sekunnin vaihteessa ja palauttaa pysäytysfunktion |

`aika` on vapaaehtoinen. Se voi olla `Date`, millisekuntiaikaleima tai päivämäärämerkkijono, ja oletuksena käytetään nykyhetkeä.

Esimerkki `AFS.now()`-kutsun paluuarvosta:

```json
{
  "time": "00:30:05",
  "date": "7.11.2026",
  "iso": "2026-11-07T00:30:05.007+03:00",
  "offset": "+03:00",
  "abbreviation": "AFS",
  "finland": { "offset": "+02:00", "abbreviation": "EET", "isSummerTime": false },
  "aheadOfFinlandHours": 1,
  "nextFinnishClockChange": "2027-03-28T01:00:00.000Z"
}
```

### Muotoilumerkit

| Merkki | Esimerkki | | Merkki | Esimerkki |
|---|---|---|---|---|
| `YYYY` | 2026 | | `HH` / `H` | 09 / 9 |
| `MMMM` | marraskuuta / November | | `mm` | 05 |
| `MM` / `M` | 03 / 3 | | `ss` | 07 |
| `DD` / `D` | 07 / 7 | | `zz` | AFS |
| `dddd` | lauantai / Saturday | | `Z` | +03:00 |

Hakasulkeissa oleva teksti tulostuu sellaisenaan, esimerkiksi `[klo]`.

Kirjasto toimii myös Nodessa: `const AFS = require("./afs.js")`.

> AFS ei tarvitse palvelinta eikä HTTP-rajapintaa, koska `afs.js` laskee ajan suoraan selaimessa käyttäjän kellosta.

## AFS omalle koneelle

Linuxissa, macOS:ssä ja WSL:ssä:

```bash
TZ="AFS-3" date
```

POSIX-muodossa etumerkki on käänteinen, joten `AFS-3` tarkoittaa UTC+3:a. Kesäaikasääntöä ei ole, joten kello ei siirry koskaan.

tz-tietokannan lähdemuodossa:

```
Zone AFS  3:00  -  AFS
```

Tiedoston voi kääntää ja ottaa käyttöön näin:

```bash
zic -d ~/zoneinfo afs.zi
TZ=~/zoneinfo/AFS date
```

## Miten sivu laskee ajan

- AFS on aina UTC + 3 tuntia.
- Suomen virallinen aika lasketaan EU:n kesäaikasäännöllä. Kesäaika alkaa maaliskuun viimeisenä sunnuntaina klo 01.00 UTC ja päättyy lokakuun viimeisenä sunnuntaina klo 01.00 UTC.
- Laskenta tehdään selaimessa. Sivu ei lähetä tietoja minnekään.

## Osallistu

Ideat, koodi ja media ovat kaikki tervetulleita! Teen projektejani siinä toivossa, että niistä olisi iloa ja hyötyä muillekin, joten tule rohkeasti mukaan. Ohjeet ovat englanniksi tiedostossa [CONTRIBUTING.md](CONTRIBUTING.md).

## Lisenssi

[MIT](LICENSE) © 2026 [JP Hakoluoto](https://github.com/jiidu)
