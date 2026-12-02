// Kaarten voor Slaap. Eén regel per kaart:
// soort|titel|leeftijd van-tot|minuten|energie (1 rustig, 2 iets actiever)|opdracht|nodig|tags
// Tags: voorlezen, aanraking, donker, telefoon, druk (helpt bij een druk lijf), piekeren (helpt bij malen), bang (helpt bij angst).
// LET OP: alleen onderaan toevoegen. Het kaartnummer is de regelpositie en staat in logboeken.
export const CATS = [
  { id: "V", naam: "Verhalen", sub: "lezen en verzinnen" },
  { id: "P", naam: "Praten", sub: "terugkijken op de dag" },
  { id: "R", naam: "Rust", sub: "ademen en ontspannen" },
  { id: "C", naam: "Creatief", sub: "tekenen en bedenken" },
  { id: "S", naam: "Stille spelletjes", sub: "zacht spelen" },
  { id: "K", naam: "Knuffel", sub: "aanraking en nabijheid" },
];

const RAW = `
V|Voorleesvoorstelling|2-8|15|1|Lees een prentenboek voor en geef elk personage een eigen stem. Je kind doet de geluiden.|prentenboek|voorlezen
V|Om de beurt een zin|4-14|15|1|Verzin samen een verhaal: iedereen zegt om de beurt één zin. Begin met: "Er was eens een slak die wilde vliegen..."|-|
V|Verhaal met drie woorden|5-14|15|1|Je kind noemt drie willekeurige woorden. Jij verzint er een verhaal mee dat eindigt in bed.|-|
V|Toen jij klein was|3-14|15|1|Vertel een waar verhaal van toen je kind een baby of peuter was. Wat deed het grappig? Hoe was de eerste nacht thuis?|-|
V|Toen ik zo oud was als jij|4-14|15|1|Vertel iets wat jij meemaakte toen je zo oud was als je kind nu: een avontuur, een streek of iets waar je bang voor was.|-|
V|Hoofdstuk per avond|6-12|20|1|Begin aan een dik boek en lees elke avond één hoofdstuk. Stop op een spannend moment.|leesboek|voorlezen
V|Kind leest voor|6-10|15|1|Ruil de rollen om: je kind leest jou voor. Jij mag "in slaap vallen" en snurken als het saai wordt.|leesboek|
V|Knuffel vertelt|2-7|10|1|Laat de knuffel vertellen wat hij vandaag allemaal heeft beleefd terwijl je kind weg was. Doe zijn stemmetje.|knuffel|
V|Jij bent de held|3-10|15|1|Vertel een verhaal waarin je kind de held is. Laat het kiezen: draak, ruimteschip of piratenschip.|-|
V|Sprookje omgedraaid|5-12|15|1|Vertel een bekend sprookje, maar alles gaat anders: de wolf is lief en Roodkapje is de stoute. Je kind mag je verbeteren.|-|
V|Fluisterverhaal|3-9|10|1|Vertel een kort verhaal, fluisterend en steeds zachter en langzamer. Het laatste woord is "welterusten".|-|druk
V|Luisterverhaal samen|4-14|25|1|Luister samen in het donker naar een luisterboek of hoorspel. Spreek vooraf af wanneer jullie stoppen.|telefoon of speaker|telefoon
V|Strip om de beurt|6-12|20|1|Lees samen een strip. Iedereen doet de stem van één personage.|stripboek|voorlezen
V|Het boek van vroeger|5-12|20|1|Lees een boek voor dat jij als kind mooi vond. Vertel waarom.|oud kinderboek|voorlezen
V|Wat als...?|7-14|15|1|Stel om de beurt een wat-als-vraag: wat als je één dag onzichtbaar was? Wat als dieren konden praten? Fantaseer samen verder.|-|
V|Verhalendobbelen|5-12|15|1|Teken 6 plaatjes op een papier (huis, bos, monster, taart, auto, maan). Gooi een dobbelsteen en verwerk het plaatje in jullie verhaal.|dobbelsteen, papier|
V|Gedicht voor het slapen|6-14|10|1|Lees een kort gedicht voor. Daarna verzint je kind er één regel bij.|gedichtenbundel|voorlezen
V|Goed nieuws|8-14|15|1|Vertel een kort, positief nieuwtje van vandaag: een gered dier, een uitvinding. Praat erover: wat zou jij doen?|-|
V|Fotoverhaal|3-14|15|1|Kijk samen naar 5 oude foto's en vertel het verhaal achter elke foto. Leg daarna de telefoon weg.|telefoon met foto's|telefoon
V|Mythe of legende|9-14|20|1|Vertel een Griekse mythe of oude sage, zoals Odysseus, Thor of de Vliegende Hollander. Lees hem eerst zelf even na.|-|
V|Vervolgverhaal|5-12|15|1|Verzin een vast personage dat elke avond een nieuw avontuur beleeft. Vandaag deel 1, morgen gaat het verder.|-|
V|Zinnen zonder e|10-14|10|1|Zeg om de beurt een zin zonder de letter e. Lukt het om er een verhaal van te maken?|-|
V|Dierenslaap|2-6|10|1|Vertel hoe dieren gaan slapen: de egel in zijn bladeren, de vleermuis ondersteboven, de vogel met zijn kop onder zijn vleugel. Doe het samen na.|-|
V|Vroeger bij opa en oma|8-14|15|1|Vertel of lees iets over hoe opa of oma vroeger leefde. Wat is er anders dan nu?|-|
P|Roos, knop en doorn|5-14|10|1|Iedereen vertelt een roos (wat ging goed), een doorn (wat was lastig) en een knop (waar kijk je naar uit).|-|
P|Drie lichtpuntjes|4-14|5|1|Noem samen drie fijne dingen van vandaag. Klein mag: lekker eten telt ook.|-|
P|Hoog en laag|3-10|5|1|Wat was het hoogtepunt van vandaag en wat het dieptepunt? Doe je arm hoog en laag erbij.|-|
P|Zorgendoosje|6-14|10|1|Schrijf of teken een zorg op een briefje en stop het in een doosje. Het doosje past er vannacht op, dan hoef jij dat niet.|doosje, papier|piekeren,bang
P|Vraag van de avond|6-14|10|1|Stel één goede vraag: waar ben je trots op? Wie liet je vandaag lachen? Wat zou je anders doen?|-|
P|Dankjewel-ronde|4-14|5|1|Iedereen zegt tegen wie hij vandaag dankbaar is en waarom. Morgen kun je het die persoon vertellen.|-|
P|Wat ik leuk aan jou vind|3-14|5|1|Noem om de beurt iets wat je leuk vindt aan de ander. Gemeend, en niet over spullen.|-|
P|Dromen bestellen|3-10|5|1|Bespreek waarover je vannacht wilt dromen. Hoe ruikt het daar, wie is erbij, wat eet je?|-|bang
P|Morgen in gedachten|5-14|5|1|Loop samen door morgen: wat gebeurt er? Waar heb je zin in, wat vind je spannend?|-|piekeren
P|Als ik de baas was|6-14|10|1|Wat zou je veranderen als jij een dag de baas was van het huis, de school of het land? Vraag door.|-|
P|Gevoelsweerbericht|4-12|5|1|Hoe is het weer vanbinnen: zonnig, bewolkt, storm? En hoe was het vanmiddag?|-|
P|Wat zit er in je hoofd?|10-14|10|1|Vraag: "Is er iets waar je over nadenkt en wat je nog niet hebt gezegd?" Luister alleen. Geef pas advies als je kind erom vraagt.|-|piekeren
P|Superkracht van vandaag|4-12|5|1|Welke superkracht gebruikte je vandaag: helpen, doorzetten, grappig zijn? Geef hem een naam.|-|
P|Top 3|7-14|10|1|Maak samen een top 3: beste snoep, mooiste plek, liefste dier, grappigste film. Iedereen stemt.|-|
P|Interview|8-14|10|1|Je kind interviewt jou als journalist met 3 vragen, daarna andersom. Een haarborstel is de microfoon.|haarborstel|
P|Mijn mooiste herinnering|5-14|10|1|Vertel om de beurt je mooiste herinnering samen. Waarom juist die?|-|
P|Muziek van nu|10-14|15|1|Laat je kind een nummer horen dat het nu mooi vindt. Luister echt en vraag wat het eraan vindt.|telefoon|telefoon
P|Trots|5-14|5|1|Vraag waar je kind vandaag trots op is. Vertel daarna waar jij trots op bent, ook op je kind.|-|
P|Wens voor een ander|5-14|5|1|Doe om de beurt een wens voor iemand anders: een vriend, opa, de juf. Fluister hem naar het raam.|-|
P|Vraag het de knuffel|2-6|5|1|Vraag de knuffel hoe zijn dag was. Je kind antwoordt voor hem. Zo hoor je vaak hoe het echt ging.|knuffel|
P|Ruzie uitpraten|6-14|10|1|Was er vandaag iets naars? Praat het rustig uit: wat gebeurde er, hoe voelde het, wat doe je morgen anders?|-|piekeren
P|Later|8-14|10|1|Waar wil je later wonen, wat wil je doen, wie zijn je vrienden? Vertel daarna jouw droom van toen jij zo oud was.|-|
P|Liever dit of dat|5-14|10|1|Stel liever-dit-of-dat-vragen: liever vliegen of onzichtbaar zijn? Pizza of pannenkoeken? Vraag waarom.|-|
R|Ballonbuik|3-10|5|1|Leg een knuffel op de buik. Adem diep in zodat hij omhoog gaat en langzaam uit. 5 keer samen.|knuffel|druk
R|Kaarsjes uitblazen|2-6|5|1|Steek je vingers op als kaarsjes. Adem diep in en blaas ze één voor één heel langzaam uit.|-|druk
R|Aanspannen en loslaten|5-14|10|1|Ga liggen. Span je tenen aan, tel tot 5 en laat los. Daarna kuiten, benen, buik, handen, schouders en gezicht.|-|druk
R|Reis door je lijf|4-12|10|1|Zeg zacht: je voeten worden zwaar en warm... je benen... je buik... tot je hoofd. Praat steeds langzamer.|-|druk
R|Vierkant ademen|8-14|5|1|Adem 4 tellen in, 4 vast, 4 uit, 4 vast. Teken met je vinger een vierkant in de lucht. 5 rondes.|-|druk,piekeren
R|Blaadjes op de beek|7-14|10|1|Ogen dicht. Leg elke gedachte die langskomt op een blaadje dat wegdrijft op een beek. Doe het 5 minuten samen.|-|piekeren
R|Fantasiereis strand|4-12|10|1|Vertel langzaam: je ligt op een warm strand, je hoort de golven, het zand kriebelt. Je kind vult aan wat het ziet.|-|druk,bang
R|Fantasiereis wolk|3-9|10|1|Vertel: een zachte wolk haalt je op en vliegt boven je huis, je school en het bos, en brengt je terug in bed.|-|bang
R|Geluiden tellen|4-14|5|1|Lig stil en tel hoeveel geluiden je hoort: een auto, de verwarming, een vogel. Fluister ze naar elkaar.|-|druk
R|Slaapliedje|2-7|5|1|Zing samen een slaapliedje, elke keer zachter. Het laatste couplet neurie je alleen.|-|
R|Rustige muziek|6-14|15|1|Luister samen met de ogen dicht naar een rustig muziekstuk. Wat zie je voor je? Vertel het na afloop.|telefoon|telefoon
R|Knuffel in slaap wiegen|2-6|5|1|Je kind wiegt de knuffel in slaap: eerst zijn pootjes, dan zijn buik, dan zijn oren. Daarna is je kind zelf aan de beurt.|knuffel|
R|Uitrekken als een kat|2-10|5|1|Rek je uit als een kat, geeuw als een leeuw en krul je op als een egel. Steeds langzamer.|-|druk
R|Hartslag voelen|6-14|5|1|Leg je hand op je hart en voel het kloppen. Adem rustig en voel of het langzamer gaat.|-|druk,bang
R|5-4-3-2-1|8-14|5|1|Noem 5 dingen die je ziet, 4 die je voelt, 3 die je hoort, 2 die je ruikt en 1 die je proeft. Helpt tegen malen.|-|piekeren,bang
R|Bijenzoem|4-12|5|1|Adem in door je neus en zoem bij het uitademen als een bij. Voel hoe je hoofd kriebelt. 5 keer.|-|druk
R|Sterrenhemel|5-14|15|1|Kijk samen uit het raam naar de sterren of de maan. Zoek de Grote Beer of verzin eigen sterrenbeelden.|-|donker
R|Dankbaar instoppen|3-10|5|1|Stop je kind in en noem bij elke instopbeweging iets waar je dankbaar voor bent.|-|
R|Gladstrijken|2-8|5|1|Je kind ligt plat en jij strijkt het met je handen glad als een laken. Van top tot teen, heel langzaam.|-|aanraking,druk
R|Aftellen van 20|5-12|5|1|Tel fluisterend terug van 20 naar 1. Bij elk getal ademen jullie één keer uit.|-|druk
R|Veilige plek|7-14|10|1|Je kind verzint een plek waar het zich helemaal veilig voelt. Beschrijf hem samen. Daar ga je vannacht naartoe.|-|bang,piekeren
R|Gedachtenschrift|11-14|10|1|Schrijf 5 minuten alles op wat in je hoofd zit. Klap het schrift dicht: het staat erin, je mag het loslaten.|schrift|piekeren
R|Yoga in bed|5-14|10|1|Doe drie rustige houdingen in bed: kindhouding, vlinder en benen tegen de muur. Elk 1 minuut.|-|druk
R|Slaapboot|2-8|10|1|Het bed is een boot. Vertel hoe hij zachtjes schommelt op het water. Wieg mee en vaar naar Dromenland.|-|
C|Rugtekening|3-14|10|1|Teken met je vinger iets op de rug van je kind. Kan het raden wat het is? Daarna andersom.|-|aanraking
C|Schaduwdieren|3-10|10|1|Maak met een zaklamp schaduwdieren op de muur: hond, vogel, konijn. Verzin er een toneelstukje bij.|zaklamp|donker
C|Droomtekening|3-10|15|1|Teken samen hoe je wilt dat je droom van vannacht eruitziet. Leg de tekening onder het kussen.|papier, potloden|bang
C|Dagstrip|6-14|15|1|Teken de dag in 4 vakjes als een strip: ochtend, middag, avond en nu.|papier, pen|
C|Verzin een dier|4-12|15|1|Verzin samen een nieuw dier, half olifant en half vlinder. Hoe heet het, wat eet het, waar slaapt het? Teken het.|papier, potloden|
C|Klei-wachter|4-10|15|1|Kneed samen van een bolletje klei een slaapdiertje dat vannacht op het nachtkastje de wacht houdt.|klei|bang
C|Rijmen|5-12|10|1|Jij zegt een woord, je kind rijmt erop. Wie gaat het langst door? Kat, mat, rat, gat...|-|
C|Eigen slaapliedje|5-12|15|1|Verzin samen een slaapliedje op een bekende melodie, over jullie huis, de kat of de dag.|-|
C|Kleurplaat samen|4-10|15|1|Kleur samen één kleurplaat: jij de ene helft, je kind de andere. Zonder woorden, alleen kleuren.|kleurplaat, potloden|
C|Brief aan later|8-14|15|1|Schrijf samen een korte brief aan je kind van over een jaar. Stop hem in een envelop met de datum erop.|papier, envelop|
C|Droomkamer|6-14|15|1|Teken je droomslaapkamer: glijbaan, hangmat, aquarium? Niets is te gek.|papier, potloden|
C|Wolkenkasteel|3-8|10|2|Bouw met kussens en dekens een wolkenkasteel om het bed. Ga er daarna in liggen en praat zacht.|kussens, dekens|
C|Origami|8-14|15|1|Vouw samen een simpel figuurtje: een kraanvogel, een kikker of een bootje. Zet het bij het bed.|vierkant papier|
C|Gekke uitvinding|7-14|10|1|Verzin samen een uitvinding die het leven makkelijker maakt: een sokkenzoeker of een huiswerkrobot. Hoe werkt hij?|-|
C|Wenssterren|4-10|15|1|Knip sterren uit papier en plak ze boven het bed. Elke ster is een wens.|papier, schaar, plakband|
C|Knuffeltoneel|3-8|10|1|Laat twee knuffels een kort toneelstukje spelen over naar bed gaan. De een wil nog niet, de ander wel.|2 knuffels|
C|Fotoalbum van de week|9-14|15|1|Kies samen de 5 mooiste foto's van deze week en verzin voor elke foto een titel.|telefoon|telefoon
C|Mandala|7-14|15|1|Kleur samen een mandala in stilte. Rustige kleuren, geen haast.|mandala, potloden|druk
C|Woordslang|6-14|10|1|Zeg om de beurt een woord dat begint met de laatste letter van het vorige: boom, maan, nacht, tent...|-|
S|Ik zie, ik zie|3-8|10|1|Speel fluisterend "ik zie ik zie wat jij niet ziet" in de slaapkamer.|-|
S|Raad het dier|3-10|10|1|Denk aan een dier. Je kind stelt ja-nee-vragen en moet het na 10 vragen raden.|-|
S|Wie ben ik?|6-14|10|1|Denk aan een bekend persoon of personage. De ander stelt ja-nee-vragen tot hij het raadt.|-|
S|Ik ga op reis|5-14|10|1|"Ik ga op reis en ik neem mee..." Iedereen herhaalt de lijst en voegt iets toe. Wie onthoudt het meest?|-|
S|Memory op bed|3-8|15|1|Speel een rondje memory op bed. Daarna opruimen en licht uit.|memoryspel|
S|Eén potje kaarten|7-14|15|1|Speel één rustig kaartspel: pesten, eenendertigen of Uno. Spreek vooraf af dat het bij één potje blijft.|speelkaarten|
S|Fluisterquiz|6-14|10|1|Stel 5 quizvragen over de dag of over je kind zelf. Antwoorden mag alleen fluisterend.|-|
S|Wat is er weg?|3-8|10|1|Leg 5 spulletjes op het bed. Je kind doet de ogen dicht en jij haalt er één weg. Wat mist er?|5 kleine spulletjes|
S|Vingerversjes|2-5|5|1|Doe een paar vingerversjes, zoals "Dit is de duim" en "Twee kleine vogeltjes". Eindig met een kriebel.|-|aanraking
S|Raadsel van de avond|7-14|10|1|Geef één raadsel. Lukt het niet? Dan mag je kind er een nachtje over slapen.|-|
S|Galgje|7-14|10|1|Speel een rondje galgje met slaapwoorden: kussen, nachtlampje, droom.|papier, pen|
S|Kwartet|6-12|15|1|Speel één rondje kwartet. Wie de meeste kwartetten heeft, mag het licht uitdoen.|kwartetspel|
S|Tenen tellen|2-4|5|1|Tel samen tenen en vingers, oren en neuzen. Van je kind, van de knuffel en van jou.|-|
S|Stille draak|4-10|10|2|Jij bent een slapende draak. Je kind moet zonder geluid de schat (een knuffel) van je buik pakken. Hoor je iets, dan brul je zachtjes.|knuffel|
S|Twee waarheden, één leugen|8-14|10|1|Vertel 3 dingen over jezelf. Twee zijn waar, één niet. Welke?|-|
S|Schaken of dammen|8-14|20|1|Speel een rustige partij schaak of dammen. Niet af? Laat het bord staan tot morgen.|schaak- of dambord|
S|Omschrijven|6-12|10|1|Beschrijf een woord zonder het te noemen. De ander raadt. Om de beurt.|-|
S|Warm en koud|4-10|10|2|Verstop een klein voorwerp in de kamer. Geef aanwijzingen: warm, warmer, koud.|klein voorwerp|
S|Breinbreker|10-14|10|1|Los samen een sudoku, kruiswoordpuzzel of logicapuzzel op. Maximaal 10 minuten.|puzzelboekje|
S|Korte quiz|10-14|10|1|Doe samen een korte quiz over een onderwerp dat je kind leuk vindt. Daarna gaan de telefoons weg.|telefoon|telefoon
K|Pizza op je rug|2-10|10|1|Maak een pizza op de rug van je kind: deeg kneden, saus smeren, kaas strooien en de oven in (warme handen).|-|aanraking
K|Wasstraat|2-8|10|2|Je kind is een auto in de wasstraat: borstels (kriebelen), water (tikkende vingers) en de föhn (blazen).|-|aanraking
K|Voetmassage|4-14|10|1|Geef een korte voetmassage met een beetje crème. Vraag: harder of zachter?|crème|aanraking,druk
K|Haren borstelen|3-14|10|1|Borstel rustig het haar van je kind en praat over de dag.|borstel|aanraking
K|Knuffelsandwich|2-8|5|1|Jij en een kussen zijn het brood, je kind is het beleg. Wat voor beleg ben je vanavond?|kussen|aanraking
K|Handmassage|5-14|5|1|Masseer om de beurt elkaars handen, elke vinger apart en rustig.|-|aanraking
K|Burrito|2-8|5|1|Rol je kind strak in de deken als een burrito. Met extra kaas: een knuffel erbij.|deken|aanraking,bang
K|Samen ademen|2-8|10|1|Lig even naast je kind en adem in hetzelfde ritme. Zonder praten.|-|aanraking,bang
K|Weerbericht op je rug|4-12|10|1|Speel het weer op de rug: regen (vingers), donder (zachte vuistjes), zon (handpalm) en wind (strelen).|-|aanraking
K|Gezichtje strelen|6-14|5|1|Strijk zacht over voorhoofd, wenkbrauwen en slapen. Je kind doet de ogen dicht.|-|aanraking,druk
K|Wiegen|2-5|5|1|Wieg je kind in je armen als een baby en zing zachtjes. Ook grote peuters vinden dat stiekem fijn.|-|aanraking
K|Schouders los|10-14|5|1|Geef een korte schoudermassage na een lange schooldag. Vraag waar het vastzit.|-|aanraking
K|Spiegelen|4-12|5|1|Ga tegenover elkaar zitten. De een beweegt heel langzaam, de ander doet het na als een spiegel.|-|
K|Muisje kruipt|2-6|5|1|"Er kruipt een muisje..." Kriebel van de voetjes tot onder de kin. Sluit af met een zachte kus.|-|aanraking
V|Welterusten-ronde|2-6|5|1|Zeg samen welterusten tegen alles in de kamer: welterusten lamp, welterusten kast, welterusten maan.|-|
V|Kijkboek|2-4|10|1|Kijk samen in een kijkboek: wijs aan, benoem en maak het geluid. Wat zegt de koe? Waar is de kat?|kijkboek|voorlezen
V|Voelboek|2-3|10|1|Lees een voelboekje en laat je kind elke bladzijde aaien, kriebelen en ruiken.|voelboek|voorlezen
R|Slaap kindje slaap|2-5|5|1|Zing "Slaap kindje slaap" en schommel zachtjes mee. Zoek daarna samen het schaapje in de kamer.|-|
S|Kiekeboe onder de deken|2-4|5|2|Speel kiekeboe onder de deken, steeds langzamer en zachter, tot je kind eronder blijft liggen.|deken|
K|Knuffels instoppen|2-6|5|1|Je kind stopt alle knuffels één voor één in en geeft ze een kus. Daarna stop jij je kind in.|knuffels|bang
P|Wat deed je vandaag?|2-5|5|1|Benoem samen wat je kind vandaag deed: eerst ontbijt, toen de opvang, toen... Help waar nodig.|-|
C|Schilderen in de lucht|2-5|5|1|Schilder met je vinger in de lucht een zon, een huis en een maan. Je kind schildert mee.|-|
S|Fluisterdieren|2-5|5|1|Doe dierengeluiden, maar zo zacht mogelijk: een fluisterkoe, een fluisterleeuw, een fluisterhond.|-|
R|Sterretjes tellen|2-6|5|1|Tel samen de sterretjes van een nachtlampje of sterrenprojector. Geef bij elke ster een naam.|nachtlampje|bang
K|Drie kusjes|2-6|5|1|Geef een eskimokus, een vlinderkus (met je wimpers) en een gewone kus. Welke vindt je kind het fijnst?|-|aanraking
V|Zoekboek|2-5|10|1|Zoek samen in een zoekboek naar de kleine muis, de rode bal of de slapende hond.|zoekboek|voorlezen
C|Knuffelfeestje|2-5|10|1|Zet de knuffels op een rij en geef ze een feestje met een zacht liedje. Daarna gaan ze allemaal slapen.|knuffels|
S|Waar is je neus?|2-3|5|1|Vraag: waar is je neus, je knie, je navel? Je kind wijst aan, daarna bij de knuffel en bij jou.|-|
R|Welterusten, straat|2-5|5|1|Loop met een zaklamp langs de ramen en zeg welterusten tegen de straat, de bomen en de maan.|zaklamp|donker
P|Lief en grappig|2-6|5|1|Vertel je kind iets liefs dat het vandaag deed, en iets grappigs. Lach er samen om.|-|
P|Wat speelt er online?|11-14|10|1|Vraag wat er speelt in de groepsapp of op social media. Luister zonder oordeel en zonder preek.|-|piekeren
C|Slaapplaylist|10-14|15|1|Maak samen een rustige afspeellijst voor het slapengaan. Om de beurt een nummer.|telefoon|telefoon
P|Dilemma|11-14|10|1|Bespreek een dilemma: zou je een geheim van een vriend doorvertellen als het iemand helpt? Er is geen goed of fout.|-|
R|Schermvrij kwartier|11-14|15|1|Leg de telefoons in een andere kamer en lig 15 minuten naast elkaar met een boek of tijdschrift.|boek|druk
`;

export const CARDS = RAW.trim().split("\n").map((r, i) => {
  const [cat, titel, lft, min, energie, opdracht, nodig, tags] = r.split("|");
  const [lftMin, lftMax] = lft.split("-").map(Number);
  return { nr: i + 1, cat, titel, lftMin, lftMax, min: +min, energie: +energie, opdracht, nodig: nodig || "-", tags: tags ? tags.split(",") : [] };
});
