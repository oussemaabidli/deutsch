import type {
  ListeningActivity,
  MockExam,
  ReadingPassage,
  WritingPrompt,
} from '../types/curriculum';

export const LISTENING_ACTIVITIES: ListeningActivity[] = [
  {
    id: 'list_a0_1',
    level: 'A0',
    title: 'Première rencontre au café',
    context: 'Deux personnes font connaissance pour la première fois.',
    dialogue: [
      { speaker: 'Anna', de: 'Hallo! Ich heiße Anna. Wie heißt du?', fr: 'Salut ! Je m’appelle Anna. Comment t’appelles-tu ?' },
      { speaker: 'Sami', de: 'Hallo Anna! Ich heiße Sami. Ich komme aus Tunesien.', fr: 'Salut Anna ! Je m’appelle Sami. Je viens de Tunisie.' },
      { speaker: 'Anna', de: 'Schön! Wohnst du jetzt hier in Berlin?', fr: 'Super ! Habites-tu maintenant ici à Berlin ?' },
      { speaker: 'Sami', de: 'Ja, ich wohne seit gestern hier und lerne Deutsch.', fr: 'Oui, j’habite ici depuis hier et j’apprends l’allemand.' },
    ],
    dictationSentences: [
      { de: 'Ich heiße Sami.', fr: 'Je m’appelle Sami.', hint: 'Attention au ß dans heiße.' },
      { de: 'Ich wohne in Berlin.', fr: 'J’habite à Berlin.', hint: 'w = [v], majuscule à Berlin.' },
    ],
    comprehensionQuestions: [
      {
        id: 'list_a0_1_q1',
        type: 'listening_comprehension',
        topic: 'Compréhension orale A0',
        prompt: 'D’où vient Sami ?',
        audioText: 'Hallo Anna! Ich heiße Sami. Ich komme aus Tunesien und wohne jetzt in Berlin.',
        options: ['De Tunisie', 'D’Allemagne', 'De France', 'D’Autriche'],
        correctAnswer: 'De Tunisie',
        explanation: 'Sami dit : « Ich komme aus Tunesien. »',
      },
    ],
  },
  {
    id: 'list_a1_1',
    level: 'A1',
    title: 'À la gare — Acheter un billet',
    context: 'Une voyageuse achète un billet de train au guichet.',
    dialogue: [
      { speaker: 'Kundin', de: 'Guten Tag! Ich möchte eine Fahrkarte nach Hamburg, bitte.', fr: 'Bonjour ! Je voudrais un billet pour Hambourg, s’il vous plaît.' },
      { speaker: 'Mitarbeiter', de: 'Gern. Wann möchten Sie fahren?', fr: 'Volontiers. Quand souhaitez-vous partir ?' },
      { speaker: 'Kundin', de: 'Heute um vierzehn Uhr dreißig.', fr: 'Aujourd’hui à 14h30.' },
      { speaker: 'Mitarbeiter', de: 'Das macht neununddreißig Euro, bitte.', fr: 'Cela fait trente-neuf euros, s’il vous plaît.' },
    ],
    dictationSentences: [
      { de: 'Ich möchte eine Fahrkarte nach Hamburg.', fr: 'Je voudrais un billet pour Hambourg.', hint: 'möchte avec ö, Fahrkarte avec majuscule.' },
      { de: 'Der Zug fährt um acht Uhr ab.', fr: 'Le train part à huit heures.', hint: 'fährt avec ä.' },
    ],
    comprehensionQuestions: [
      {
        id: 'list_a1_1_q1',
        type: 'listening_comprehension',
        topic: 'Compréhension orale A1',
        prompt: 'Combien coûte le billet pour Hambourg ?',
        audioText: 'Eine Fahrkarte nach Hamburg um vierzehn Uhr dreißig macht neununddreißig Euro.',
        options: ['39 €', '93 €', '29 €', '49 €'],
        correctAnswer: '39 €',
        explanation: 'neununddreißig = 9 + 30 = 39 euros.',
      },
    ],
  },
  {
    id: 'list_a2_1',
    level: 'A2',
    title: 'Rendez-vous chez le médecin',
    context: 'Un patient appelle le cabinet médical pour prendre rendez-vous.',
    dialogue: [
      { speaker: 'Praxis', de: 'Praxis Dr. Weber, guten Morgen.', fr: 'Cabinet du Dr Weber, bonjour.' },
      { speaker: 'Patient', de: 'Guten Morgen. Ich war gestern krank und habe heute noch Fieber.', fr: 'Bonjour. J’étais malade hier et j’ai encore de la fièvre aujourd’hui.' },
      { speaker: 'Praxis', de: 'Können Sie heute um elf Uhr vorbeikommen?', fr: 'Pouvez-vous passer aujourd’hui à onze heures ?' },
      { speaker: 'Patient', de: 'Ja, danke sehr! Ich nehme den Bus und komme pünktlich.', fr: 'Oui, merci beaucoup ! Je prends le bus et j’arrive à l’heure.' },
    ],
    dictationSentences: [
      { de: 'Gestern hatte ich starke Kopfschmerzen.', fr: 'Hier j’avais de forts maux de tête.', hint: 'Präteritum : hatte.' },
      { de: 'Ich fahre mit dem Bus zum Arzt.', fr: 'Je vais chez le médecin en bus.', hint: 'mit + Dativ (dem), zu + dem = zum.' },
    ],
    comprehensionQuestions: [
      {
        id: 'list_a2_1_q1',
        type: 'listening_comprehension',
        topic: 'Compréhension orale A2',
        prompt: 'À quelle heure le patient a-t-il rendez-vous ?',
        audioText: 'Praxis Doktor Weber. Sie können heute um elf Uhr dreißig vorbeikommen.',
        options: ['11h30', '11h00', '10h30', '14h00'],
        correctAnswer: '11h30',
        explanation: 'um elf Uhr dreißig = 11h30.',
      },
    ],
  },
  {
    id: 'list_b1_1',
    level: 'B1',
    title: 'Discussion sur le télétravail',
    context: 'Deux collègues comparent le travail au bureau et le télétravail.',
    dialogue: [
      { speaker: 'Lukas', de: 'Obwohl ich meine Kollegen mag, arbeite ich zweimal pro Woche im Homeoffice.', fr: 'Bien que j’aime mes collègues, je travaille deux fois par semaine en télétravail.' },
      { speaker: 'Miriam', de: 'Das verstehe ich. Wenn ich zu Hause arbeite, kann ich mich besser konzentrieren.', fr: 'Je comprends. Quand je travaille à la maison, je peux mieux me concentrer.' },
      { speaker: 'Lukas', de: 'Außerdem spare ich Zeit, weil ich nicht mit dem Zug pendeln muss.', fr: 'En plus, je gagne du temps parce que je ne dois pas faire la navette en train.' },
    ],
    dictationSentences: [
      { de: 'Wenn ich zu Hause arbeite, spare ich viel Zeit.', fr: 'Quand je travaille à la maison, je gagne beaucoup de temps.', hint: 'Virgule après la subordonnée, suivie du verbe « spare ».' },
    ],
    comprehensionQuestions: [
      {
        id: 'list_b1_1_q1',
        type: 'listening_comprehension',
        topic: 'Compréhension orale B1',
        prompt: 'Combien de fois par semaine Lukas travaille-t-il en télétravail ?',
        audioText: 'Obwohl ich meine Kollegen mag, arbeite ich zweimal pro Woche im Homeoffice.',
        options: ['Deux fois par semaine', 'Tous les jours', 'Une fois par mois', 'Jamais'],
        correctAnswer: 'Deux fois par semaine',
        explanation: 'zweimal pro Woche = deux fois par semaine.',
      },
    ],
  },
  {
    id: 'list_b2_1',
    level: 'B2',
    title: 'Chronique radio sur la transition énergétique',
    context: 'Un journaliste résume un rapport sur les énergies renouvelables.',
    dialogue: [
      { speaker: 'Moderatorin', de: 'Laut einer neuen Studie lässt sich der Energieverbrauch in Städten deutlich senken.', fr: 'Selon une nouvelle étude, la consommation d’énergie dans les villes peut être nettement réduite.' },
      { speaker: 'Experte', de: 'Trotz der hohen Anfangsinvestitionen lohnt sich der Ausbau der Solarenergie langfristig.', fr: 'Malgré les investissements initiaux élevés, le développement de l’énergie solaire est rentable à long terme.' },
    ],
    dictationSentences: [
      { de: 'Je effizienter die Gebäude sind, desto weniger Energie wird verbraucht.', fr: 'Plus les bâtiments sont efficaces, moins on consomme d’énergie.', hint: 'Corrélation je...desto + passif wird verbraucht.' },
    ],
    comprehensionQuestions: [
      {
        id: 'list_b2_1_q1',
        type: 'listening_comprehension',
        topic: 'Compréhension orale B2',
        prompt: 'Que souligne l’expert à propos de l’énergie solaire ?',
        audioText: 'Trotz der hohen Anfangsinvestitionen lohnt sich der Ausbau der Solarenergie langfristig.',
        options: [
          'Elle est rentable à long terme malgré le coût initial élevé.',
          'Elle est trop chère et inutile.',
          'Elle ne fonctionne que dans le sud.',
          'Elle va disparaître dans cinq ans.',
        ],
        correctAnswer: 'Elle est rentable à long terme malgré le coût initial élevé.',
        explanation: 'lohnt sich langfristig = est rentable à long terme.',
      },
    ],
  },
];

export const READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'read_a0_1',
    level: 'A0',
    title: 'Meine kleine Familie',
    topic: 'Famille & Présentation',
    textDe:
      'Hallo! Ich heiße Karim und bin zwanzig Jahre alt. Ich komme aus Tunesien, aber ich wohne jetzt in München. Meine Familie ist sehr nett. Mein Vater heißt Ali und meine Mutter heißt Salma. Ich habe eine Schwester. Sie heißt Lina und ist siebzehn Jahre alt. Am Morgen trinke ich Kaffee und lerne Deutsch.',
    textFr:
      'Salut ! Je m’appelle Karim et j’ai vingt ans. Je viens de Tunisie, mais j’habite maintenant à Munich. Ma famille est très gentille. Mon père s’appelle Ali et ma mère s’appelle Salma. J’ai une sœur. Elle s’appelle Lina et a dix-sept ans. Le matin, je bois du café et j’apprends l’allemand.',
    glossary: [
      { word: 'jetzt', baseForm: 'jetzt', fr: 'maintenant' },
      { word: 'nett', baseForm: 'nett', fr: 'gentil / agréable' },
      { word: 'am Morgen', baseForm: 'der Morgen', fr: 'le matin' },
    ],
    questions: [
      {
        id: 'read_a0_1_q1',
        type: 'reading_comprehension',
        topic: 'Compréhension écrite A0',
        prompt: 'Quel âge a la sœur de Karim ?',
        options: ['17 ans', '20 ans', '16 ans', '27 ans'],
        correctAnswer: '17 ans',
        explanation: 'Le texte dit : « Sie heißt Lina und ist siebzehn Jahre alt. »',
      },
      {
        id: 'read_a0_1_q2',
        type: 'reading_comprehension',
        topic: 'Compréhension écrite A0',
        prompt: 'Où habite Karim actuellement ?',
        options: ['À Munich', 'À Berlin', 'À Tunis', 'À Vienne'],
        correctAnswer: 'À Munich',
        explanation: '« ich wohne jetzt in München. »',
      },
    ],
  },
  {
    id: 'read_a1_1',
    level: 'A1',
    title: 'Ein normaler Arbeitstag von Lea',
    topic: 'Routine & Travail',
    textDe:
      'Lea steht jeden Tag um halb sieben auf. Zuerst duscht sie und frühstückt ein Brötchen mit Käse. Um acht Uhr fährt sie mit der U-Bahn ins Büro. Sie arbeitet als Informatikerin und spricht im Team oft Englisch und Deutsch. Um siebzehn Uhr kauft sie im Supermarkt Obst ein. Am Abend liest sie gern ein Buch oder ruft ihre Freunde an.',
    textFr:
      'Lea se lève chaque jour à 6h30. D’abord elle prend une douche et prend un petit pain avec du fromage au petit-déjeuner. À huit heures, elle va au bureau en métro. Elle travaille comme informaticienne et parle souvent anglais et allemand dans son équipe. À dix-sept heures, elle achète des fruits au supermarché. Le soir, elle aime lire un livre ou appeler ses amis.',
    glossary: [
      { word: 'halb sieben', baseForm: 'halb sieben', fr: '6h30 (litt. demi-sept)' },
      { word: 'U-Bahn', baseForm: 'die U-Bahn', fr: 'le métro' },
      { word: 'Obst', baseForm: 'das Obst', fr: 'les fruits' },
    ],
    questions: [
      {
        id: 'read_a1_1_q1',
        type: 'reading_comprehension',
        topic: 'Compréhension écrite A1',
        prompt: 'Comment Lea se rend-elle au bureau ?',
        options: ['En métro (U-Bahn)', 'En voiture', 'À vélo', 'En train'],
        correctAnswer: 'En métro (U-Bahn)',
        explanation: '« fährt sie mit der U-Bahn ins Büro. »',
      },
      {
        id: 'read_a1_1_q2',
        type: 'true_false',
        topic: 'Compréhension écrite A1',
        prompt: 'Vrai ou Faux : Lea fait ses courses le matin avant le travail.',
        options: ['Vrai', 'Faux'],
        correctAnswer: 'Faux',
        explanation: 'Faux : elle fait ses courses à 17 heures (um siebzehn Uhr).',
      },
    ],
  },
  {
    id: 'read_a2_1',
    level: 'A2',
    title: 'Umzug in eine neue Wohnung',
    topic: 'Logement',
    textDe:
      'Letzten Monat ist Tobias umgezogen, weil seine alte Wohnung zu klein war. Seine neue Wohnung hat drei helle Zimmer und liegt direkt neben einem großen Park. Gestern hat er ein neues Sofa gekauft und es vor das Fenster gestellt. Seine Freunde haben ihm beim Umzug geholfen. Deshalb hat Tobias sie heute Abend zum Essen eingeladen.',
    textFr:
      'Le mois dernier, Tobias a déménagé parce que son ancien appartement était trop petit. Son nouvel appartement a trois pièces lumineuses et se trouve juste à côté d’un grand parc. Hier, il a acheté un nouveau canapé et l’a placé devant la fenêtre. Ses amis l’ont aidé pour le déménagement. C’est pourquoi Tobias les a invités à dîner ce soir.',
    glossary: [
      { word: 'umgezogen', baseForm: 'umziehen (ist umgezogen)', fr: 'déménager' },
      { word: 'hell', baseForm: 'hell', fr: 'lumineux / clair' },
      { word: 'eingeladen', baseForm: 'einladen (hat eingeladen)', fr: 'inviter' },
    ],
    questions: [
      {
        id: 'read_a2_1_q1',
        type: 'reading_comprehension',
        topic: 'Compréhension écrite A2',
        prompt: 'Pourquoi Tobias a-t-il déménagé ?',
        options: [
          'Parce que son ancien appartement était trop petit.',
          'Parce que le loyer était trop élevé.',
          'Parce qu’il a changé de ville.',
          'Parce qu’il n’aimait pas le parc.',
        ],
        correctAnswer: 'Parce que son ancien appartement était trop petit.',
        explanation: '« ..., weil seine alte Wohnung zu klein war. »',
      },
      {
        id: 'read_a2_1_q2',
        type: 'reading_comprehension',
        topic: 'Compréhension écrite A2',
        prompt: 'Où Tobias a-t-il placé son nouveau canapé ?',
        options: ['Devant la fenêtre', 'Dans la cuisine', 'À côté de l’étagère', 'Dans le parc'],
        correctAnswer: 'Devant la fenêtre',
        explanation: '« und es vor das Fenster gestellt. »',
      },
    ],
  },
  {
    id: 'read_b1_1',
    level: 'B1',
    title: 'Carsharing in deutschen Großstädten',
    topic: 'Société & Environnement',
    textDe:
      'Immer mehr Menschen in Deutschland verzichten auf ein eigenes Auto, obwohl sie manchmal einen Wagen brauchen. Stattdessen nutzen sie Carsharing-Angebote, die per App gebucht werden können. Diese Entwicklung schont nicht nur die Umwelt, sondern spart auch Geld, weil Parkplätze in Großstädten sehr teuer geworden sind. Experten schätzen, dass ein geteiltes Auto bis zu zehn private Fahrzeuge ersetzen kann.',
    textFr:
      'De plus en plus de personnes en Allemagne renoncent à posséder leur propre voiture, bien qu’elles aient parfois besoin d’un véhicule. À la place, elles utilisent des offres d’autopartage qui peuvent être réservées via une application. Cette évolution préserve non seulement l’environnement, mais économise aussi de l’argent, car les places de parking dans les grandes villes sont devenues très chères. Les experts estiment qu’une voiture partagée peut remplacer jusqu’à dix véhicules privés.',
    glossary: [
      { word: 'verzichten auf', baseForm: 'verzichten auf (+ Akk.)', fr: 'renoncer à' },
      { word: 'schonen', baseForm: 'schonen', fr: 'préserver / ménager' },
      { word: 'ersetzen', baseForm: 'ersetzen', fr: 'remplacer' },
    ],
    questions: [
      {
        id: 'read_b1_1_q1',
        type: 'reading_comprehension',
        topic: 'Compréhension écrite B1',
        prompt: 'Quels sont les deux avantages du Carsharing cités dans le texte ?',
        options: [
          'Il protège l’environnement et fait économiser de l’argent.',
          'Il est gratuit et plus rapide que le TGV.',
          'Il permet de voyager à l’étranger sans passeport.',
          'Il augmente le nombre de places de parking.',
        ],
        correctAnswer: 'Il protège l’environnement et fait économiser de l’argent.',
        explanation: '« schont nicht nur die Umwelt, sondern spart auch Geld. »',
      },
    ],
  },
  {
    id: 'read_b2_1',
    level: 'B2',
    title: 'Lebenslanges Lernen in der digitalen Arbeitswelt',
    topic: 'Économie & Technologie',
    textDe:
      'Angesichts der rasanten Digitalisierung verändert sich die Arbeitswelt schneller denn je. Während früher eine einmal absolvierte Berufsausbildung oft für das gesamte Erwerbsleben ausreichte, gilt heute lebenslanges Lernen als unverzichtbare Schlüsselkompetenz. Unternehmen investieren zunehmend in interne Weiterbildungsprogramme, damit ihre Beschäftigten den wachsenden Anforderungen gerecht werden können. Zwar erfordert diese ständige Anpassung hohe Flexibilität, doch eröffnet sie zugleich vielfältige berufliche Perspektiven.',
    textFr:
      'Face à la numérisation rapide, le monde du travail évolue plus vite que jamais. Alors qu’autrefois une formation professionnelle suivie une seule fois suffisait souvent pour toute la vie active, la formation continue tout au long de la vie est aujourd’hui considérée comme une compétence clé indispensable. Les entreprises investissent de plus en plus dans des programmes internes de formation continue afin que leurs employés puissent répondre aux exigences croissantes. Certes, cette adaptation permanente exige une grande flexibilité, mais elle ouvre en même temps des perspectives professionnelles variées.',
    glossary: [
      { word: 'angesichts', baseForm: 'angesichts (+ Gén.)', fr: 'face à / compte tenu de' },
      { word: 'unverzichtbar', baseForm: 'unverzichtbar', fr: 'indispensable' },
      { word: 'Weiterbildung', baseForm: 'die Weiterbildung', fr: 'la formation continue' },
    ],
    questions: [
      {
        id: 'read_b2_1_q1',
        type: 'reading_comprehension',
        topic: 'Compréhension écrite B2',
        prompt: 'Selon l’auteur, quel est le paradoxe/contraste de l’apprentissage tout au long de la vie ?',
        options: [
          'Il exige beaucoup de flexibilité, mais offre en retour de nombreuses perspectives professionnelles.',
          'Il est uniquement utile dans le secteur médical.',
          'Il remplace complètement les diplômes universitaires.',
          'Il réduit les investissements des entreprises.',
        ],
        correctAnswer: 'Il exige beaucoup de flexibilité, mais offre en retour de nombreuses perspectives professionnelles.',
        explanation: '« Zwar erfordert diese ständige Anpassung hohe Flexibilität, doch eröffnet sie zugleich vielfältige berufliche Perspektiven. »',
      },
    ],
  },
];

export const WRITING_PROMPTS: WritingPrompt[] = [
  {
    id: 'write_a1_1',
    level: 'A1',
    format: 'message',
    title: 'Court message pour se présenter (A1)',
    instructionFr:
      'Écrivez un court message (20 mots min.) à un nouveau correspondant allemand : saluez-le, donnez votre prénom, dites d’où vous venez et ce que vous aimez faire.',
    requiredElements: [
      { label: 'Salutation', keywords: ['hallo', 'guten tag', 'liebe', 'lieber'], explanation: 'Commencez par une salutation (Hallo / Guten Tag).' },
      { label: 'Nom', keywords: ['heiße', 'heisse', 'name ist', 'ich bin'], explanation: 'Présentez votre nom avec « Ich heiße... » ou « Mein Name ist... ».' },
      { label: 'Origine / Lieu', keywords: ['komme aus', 'wohne in'], explanation: 'Indiquez d’où vous venez (komme aus) ou où vous habitez (wohne in).' },
      { label: 'Verbe conjugué / loisir', keywords: ['lerne', 'mag', 'spiele', 'trinke', 'lese', 'gern'], explanation: 'Utilisez un verbe au présent ou « gern ».' },
    ],
    minWords: 18,
    modelAnswerDe:
      'Hallo Lukas! Ich heiße Sami und komme aus Tunesien. Jetzt wohne ich in Lyon und lerne Deutsch. In meiner Freizeit spiele ich gern Fußball und lese Bücher. Viele Grüße!',
    modelAnswerFr:
      'Salut Lukas ! Je m’appelle Sami et je viens de Tunisie. Maintenant j’habite à Lyon et j’apprends l’allemand. Pendant mon temps libre, j’aime jouer au football et lire des livres. Amitiés !',
    tipsFr: [
      'N’oubliez pas la majuscule à tous les noms communs (Freizeit, Bücher, Deutsch).',
      'Vérifiez que le verbe conjugué est bien en 2e position.',
    ],
  },
  {
    id: 'write_a2_1',
    level: 'A2',
    format: 'email',
    title: 'E-mail pour décaler un rendez-vous (A2)',
    instructionFr:
      'Vous êtes malade et devez reporter un rendez-vous avec votre collègue Frau Weber. Écrivez un e-mail poli en utilisant « weil » ou « deshalb » et proposez un autre jour.',
    requiredElements: [
      { label: 'Formule d’appel polie', keywords: ['sehr geehrte', 'liebe frau', 'guten tag frau'], explanation: 'Utilisez « Sehr geehrte Frau Weber, » ou « Liebe Frau Weber, ».' },
      { label: 'Excuse / Motif', keywords: ['entschuldigung', 'tut mir leid', 'leider', 'krank', 'fieber'], explanation: 'Expliquez poliment pourquoi vous ne pouvez pas venir (leider / krank).' },
      { label: 'Connecteur logique', keywords: ['weil', 'deshalb', 'denn'], explanation: 'Reliez vos idées avec « weil », « deshalb » ou « denn ».' },
      { label: 'Formule de clôture', keywords: ['grüßen', 'grüssen', 'viele grüße', 'freundlichen grüßen'], explanation: 'Terminez par « Mit freundlichen Grüßen » ou « Viele Grüße ».' },
    ],
    minWords: 28,
    modelAnswerDe:
      'Sehr geehrte Frau Weber,\n\nes tut mir sehr leid, aber ich kann morgen leider nicht zum Termin kommen, weil ich Fieber habe. Deshalb möchte ich unseren Termin auf Freitag verschieben. Passt es Ihnen am Freitag um 10 Uhr?\n\nMit freundlichen Grüßen\nKarim',
    modelAnswerFr:
      'Chère Madame Weber,\n\nje suis vraiment désolé, mais je ne peux malheureusement pas venir au rendez-vous demain parce que j’ai de la fièvre. C’est pourquoi j’aimerais reporter notre rendez-vous à vendredi. Est-ce que vendredi à 10h vous convient ?\n\nCordialement,\nKarim',
    tipsFr: [
      'Avec « weil », placez le verbe conjugué à la toute fin.',
      'Avec « deshalb », placez le verbe conjugué juste après deshalb.',
    ],
  },
  {
    id: 'write_b1_1',
    level: 'B1',
    format: 'lettre_formelle',
    title: 'Lettre de réclamation / Demande formelle (B1)',
    instructionFr:
      'Vous avez réservé un hôtel ou un cours d’allemand, mais quelque chose ne correspondait pas à la description. Rédigez une lettre formelle polie exposant le problème et demandant une solution.',
    requiredElements: [
      { label: 'Ouverture formelle', keywords: ['sehr geehrte'], explanation: 'Commencez par « Sehr geehrte Damen und Herren, ».' },
      { label: 'Exposé du problème', keywords: ['problem', 'leider', 'obwohl', 'beschwerde', 'nicht'], explanation: 'Décrivez la situation avec contraste (obwohl / leider).' },
      { label: 'Politesse au Konjunktiv II', keywords: ['würde', 'könnten', 'hätte', 'bitte'], explanation: 'Formulez une demande polie avec « Ich würde... » ou « Könnten Sie... ».' },
      { label: 'Clôture formelle', keywords: ['mit freundlichen grüßen', 'mit freundlichen grüssen'], explanation: 'Terminez par « Mit freundlichen Grüßen ».' },
    ],
    minWords: 40,
    modelAnswerDe:
      'Sehr geehrte Damen und Herren,\n\nich habe letzte Woche ein Zimmer in Ihrem Hotel gebucht. Obwohl ich ein ruhiges Zimmer reserviert hatte, war es nachts sehr laut. Könnten Sie mir bitte für die nächste Nacht ein anderes Zimmer geben? Ich würde mich über eine schnelle Lösung sehr freuen.\n\nMit freundlichen Grüßen\nAmira Ben Ali',
    modelAnswerFr:
      'Mesdames, Messieurs,\n\nj’ai réservé une chambre dans votre hôtel la semaine dernière. Bien que j’aie réservé une chambre calme, il y avait beaucoup de bruit la nuit. Pourriez-vous s’il vous plaît me donner une autre chambre pour la nuit prochaine ? Je me réjouirais beaucoup d’une solution rapide.\n\nCordialement,\nAmira Ben Ali',
    tipsFr: [
      'Utilisez le Konjunktiv II (Könnten Sie..., Ich würde mich freuen) pour rester diplomate.',
    ],
  },
  {
    id: 'write_b2_1',
    level: 'B2',
    format: 'argumentation',
    title: 'Essai d’argumentation B2 : Télétravail et avenir du travail',
    instructionFr:
      'Rédigez un paragraphe argumenté (55 mots min.) sur les avantages et inconvénients du télétravail (Homeoffice) en utilisant au moins deux connecteurs B2 (einerseits/andererseits, zwar/aber, je...desto, indem, sodass) et une phrase d’avis personnel.',
    requiredElements: [
      { label: 'Structure équilibrée', keywords: ['einerseits', 'andererseits', 'zwar', 'aber', 'jedoch'], explanation: 'Présentez deux points de vue avec einerseits...andererseits ou zwar...aber.' },
      { label: 'Connecteur avancé', keywords: ['indem', 'sodass', 'desto', 'sowohl', 'trotz', 'wegen'], explanation: 'Intégrez au moins un connecteur avancé (indem, sodass, je...desto, trotz).' },
      { label: 'Prise de position', keywords: ['meiner meinung', 'überzeugt', 'zusammenfassend', 'glaube', 'denke', 'halte'], explanation: 'Exprimez clairement votre conclusion (« Meiner Meinung nach... » ou « Zusammenfassend lässt sich sagen... »).' },
    ],
    minWords: 50,
    modelAnswerDe:
      'Die Frage, ob Homeoffice langfristig sinnvoll ist, wird intensiv diskutiert. Einerseits bietet das Arbeiten von zu Hause aus mehr Flexibilität, sodass Beruf und Familie besser vereinbart werden können. Andererseits fehlt oft der direkte Austausch im Team, wodurch die Kreativität leiden kann. Meiner Meinung nach ist ein hybrides Modell die beste Lösung, indem man die Vorteile beider Arbeitsformen kombiniert.',
    modelAnswerFr:
      'La question de savoir si le télétravail est pertinent à long terme est intensément débattue. D’une part, le travail à domicile offre davantage de flexibilité, de sorte que vie professionnelle et vie familiale peuvent mieux être conciliées. D’autre part, l’échange direct en équipe manque souvent, ce qui peut nuire à la créativité. À mon avis, un modèle hybride est la meilleure solution en combinant les avantages des deux modes de travail.',
    tipsFr: [
      'Privilégiez la nominalisation (das Arbeiten, aufgrund des Zeitgewinns) et des verbes précis (ermöglichen, erschweren, beitragen zu).',
    ],
  },
];

export const MOCK_EXAMS: MockExam[] = [
  {
    id: 'exam_a1',
    level: 'A1',
    title: 'Examen blanc A1 — Fondations',
    subtitle: 'Évaluation complète originale inspirée du niveau CECRL A1 (Lesen, Hören, Schreiben, Sprechen)',
    totalDurationMinutes: 35,
    passingScorePercent: 60,
    sections: [
      {
        id: 'lesen',
        title: 'Teil 1 : Lesen (Compréhension écrite)',
        instructions: 'Lisez attentivement les courts textes suivants et répondez aux questions.',
        durationMinutes: 10,
        questions: [
          {
            id: 'ex_a1_r1',
            type: 'reading_comprehension',
            topic: 'Compréhension écrite A1',
            passage:
              'Annonce : « Café Sonnenschein – Jetzt jeden Sonntag frisches Frühstück von 8 bis 12 Uhr! Kaffee, Tee, Brot, Käse und Obst für nur 9 Euro. »',
            prompt: 'Quand le petit-déjeuner est-il servi au Café Sonnenschein ?',
            options: ['Le dimanche de 8h à 12h', 'Tous les jours à 9h', 'Le samedi soir', 'Le lundi matin'],
            correctAnswer: 'Le dimanche de 8h à 12h',
            explanation: 'jeden Sonntag von 8 bis 12 Uhr = chaque dimanche de 8h à 12h.',
          },
          {
            id: 'ex_a1_r2',
            type: 'reading_comprehension',
            topic: 'Compréhension écrite A1',
            passage:
              'Message de Sarah : « Hallo Tom, ich muss heute bis 19 Uhr arbeiten. Kannst du bitte Milch und Brot einkaufen? Ich koche später Pasta. Danke! »',
            prompt: 'Que doit acheter Tom ?',
            options: ['Du lait et du pain', 'Des pâtes et du fromage', 'Du café et de l’eau', 'Des pommes'],
            correctAnswer: 'Du lait et du pain',
            explanation: 'Milch und Brot einkaufen = acheter du lait et du pain.',
          },
          {
            id: 'ex_a1_r3',
            type: 'true_false',
            topic: 'Compréhension écrite A1',
            passage: 'Panneau : « Stadtbibliothek : Montag bis Freitag 9–18 Uhr geöffnet. Samstag und Sonntag geschlossen. »',
            prompt: 'Vrai ou Faux : La bibliothèque est ouverte le samedi matin.',
            options: ['Vrai', 'Faux'],
            correctAnswer: 'Faux',
            explanation: 'Samstag und Sonntag geschlossen = fermé samedi et dimanche.',
          },
        ],
      },
      {
        id: 'hoeren',
        title: 'Teil 2 : Hören (Compréhension orale)',
        instructions: 'Écoutez les annonces et dialogues en allemand puis choisissez la bonne réponse.',
        durationMinutes: 10,
        questions: [
          {
            id: 'ex_a1_h1',
            type: 'listening_comprehension',
            topic: 'Compréhension orale A1',
            prompt: 'À quelle heure part le train pour Munich ?',
            audioText: 'Achtung am Gleis vier: Der Zug nach München fährt heute um zehn Uhr fünfzehn ab.',
            options: ['10h15', '10h50', '4h15', '14h10'],
            correctAnswer: '10h15',
            explanation: 'um zehn Uhr fünfzehn = 10h15.',
          },
          {
            id: 'ex_a1_h2',
            type: 'listening_comprehension',
            topic: 'Compréhension orale A1',
            prompt: 'Combien coûte le manteau en promotion ?',
            audioText: 'Guten Tag! Der blaue Mantel kostet heute nur fünfundvierzig Euro.',
            options: ['45 €', '54 €', '35 €', '65 €'],
            correctAnswer: '45 €',
            explanation: 'fünfundvierzig = 5 + 40 = 45 €.',
          },
          {
            id: 'ex_a1_h3',
            type: 'listening_comprehension',
            topic: 'Compréhension orale A1',
            prompt: 'Où travaille la sœur de Lukas ?',
            audioText: 'Meine Schwester heißt Julia. Sie wohnt in Bonn und arbeitet in einer Apotheke.',
            options: ['Dans une pharmacie', 'Dans une école', 'Dans un hôpital', 'Dans un supermarché'],
            correctAnswer: 'Dans une pharmacie',
            explanation: 'in einer Apotheke = dans une pharmacie.',
          },
        ],
      },
      {
        id: 'schreiben',
        title: 'Teil 3 : Schreiben (Expression écrite)',
        instructions: 'Rédigez un court message répondant à tous les points demandés.',
        durationMinutes: 10,
        writingPrompt: WRITING_PROMPTS[0],
      },
      {
        id: 'sprechen',
        title: 'Teil 4 : Sprechen (Pratique orale guidée)',
        instructions: 'Lisez les consignes, préparez votre réponse à voix haute (utilisez le bouton audio pour écouter le modèle), puis cochez les points validés.',
        durationMinutes: 5,
        speakingTasks: [
          {
            id: 'sp_a1_1',
            promptFr: 'Présentez-vous en 4 phrases (nom, âge, pays/ville, langues parlées, profession ou études).',
            contextDe: 'Vorstellung (A1)',
            sampleResponseDe:
              'Guten Tag! Ich heiße Nadia und bin vierundzwanzig Jahre alt. Ich komme aus Tunesien, aber ich wohne in Berlin. Ich spreche Arabisch, Französisch und lerne Deutsch. Ich bin Studentin.',
            sampleResponseFr:
              'Bonjour ! Je m’appelle Nadia et j’ai 24 ans. Je viens de Tunisie, mais j’habite à Berlin. Je parle arabe, français et j’apprends l’allemand. Je suis étudiante.',
            checklist: [
              'J’ai donné mon nom avec « Ich heiße... »',
              'J’ai utilisé « sein » pour mon âge (Ich bin ... Jahre alt)',
              'J’ai donné mon pays avec « kommen aus » et ma ville avec « wohnen in »',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'exam_a2',
    level: 'A2',
    title: 'Examen blanc A2 — Élémentaire',
    subtitle: 'Évaluation complète originale inspirée du niveau CECRL A2 (Lesen, Hören, Schreiben, Sprechen)',
    totalDurationMinutes: 45,
    passingScorePercent: 60,
    sections: [
      {
        id: 'lesen',
        title: 'Teil 1 : Lesen (Compréhension écrite)',
        instructions: 'Lisez les textes et répondez aux questions.',
        durationMinutes: 12,
        questions: [
          {
            id: 'ex_a2_r1',
            type: 'reading_comprehension',
            topic: 'Compréhension écrite A2',
            passage:
              'E-Mail von Marc: « Hallo Paul, letztes Wochenende bin ich mit dem Zug nach Dresden gefahren. Leider war das Wetter am Samstag kalt, deshalb habe ich ein Museum besucht. Am Sonntag schien die Sonne und ich bin durch die Altstadt spaziert. »',
            prompt: 'Pourquoi Marc a-t-il visité un musée samedi ?',
            options: [
              'Parce qu’il faisait froid.',
              'Parce que le train avait du retard.',
              'Parce qu’il n’aimait pas la vieille ville.',
              'Parce que le musée était gratuit.',
            ],
            correctAnswer: 'Parce qu’il faisait froid.',
            explanation: '« Leider war das Wetter am Samstag kalt, deshalb habe ich ein Museum besucht. »',
          },
          {
            id: 'ex_a2_r2',
            type: 'reading_comprehension',
            topic: 'Compréhension écrite A2',
            passage:
              'Anzeige: « Suche nette Mitbewohnerin für 2-Zimmer-Wohnung im Zentrum. Miete: 420 Euro. Küche und Bad teilen wir. Haustiere sind leider nicht erlaubt. »',
            prompt: 'Qu’est-ce qui est interdit dans cet appartement ?',
            options: ['Les animaux domestiques', 'Cuisiner le soir', 'Inviter des amis', 'Partager la salle de bain'],
            correctAnswer: 'Les animaux domestiques',
            explanation: 'Haustiere sind leider nicht erlaubt = les animaux ne sont pas autorisés.',
          },
        ],
      },
      {
        id: 'hoeren',
        title: 'Teil 2 : Hören (Compréhension orale)',
        instructions: 'Écoutez attentivement les extraits audio.',
        durationMinutes: 12,
        questions: [
          {
            id: 'ex_a2_h1',
            type: 'listening_comprehension',
            topic: 'Compréhension orale A2',
            prompt: 'Quel cadeau Laura offre-t-elle à son frère ?',
            audioText: 'Mein Bruder interessiert sich für Technik, deshalb schenke ich ihm eine neue Smartwatch zum Geburtstag.',
            options: ['Une montre connectée', 'Un livre d’histoire', 'Un vélo de course', 'Des écouteurs'],
            correctAnswer: 'Une montre connectée',
            explanation: 'eine neue Smartwatch = une nouvelle montre connectée.',
          },
          {
            id: 'ex_a2_h2',
            type: 'listening_comprehension',
            topic: 'Compréhension orale A2',
            prompt: 'Où se trouve le passeport selon le dialogue ?',
            audioText: 'Hast du deinen Reisepass gesehen? — Ja, er liegt auf dem Schreibtisch neben der Lampe.',
            options: ['Sur le bureau à côté de la lampe', 'Dans le sac à dos', 'Sous la table', 'Dans la cuisine'],
            correctAnswer: 'Sur le bureau à côté de la lampe',
            explanation: 'auf dem Schreibtisch neben der Lampe.',
          },
        ],
      },
      {
        id: 'schreiben',
        title: 'Teil 3 : Schreiben (Expression écrite)',
        instructions: 'Rédigez l’e-mail demandé en respectant la grammaire A2.',
        durationMinutes: 12,
        writingPrompt: WRITING_PROMPTS[1],
      },
      {
        id: 'sprechen',
        title: 'Teil 4 : Sprechen (Pratique orale guidée)',
        instructions: 'Entraînez-vous à raconter un événement passé au Perfekt et à justifier avec « weil ».',
        durationMinutes: 9,
        speakingTasks: [
          {
            id: 'sp_a2_1',
            promptFr: 'Racontez votre dernier week-end : où êtes-vous allé, qu’avez-vous fait et pourquoi vous avez aimé.',
            contextDe: 'Über das Wochenende sprechen (A2)',
            sampleResponseDe:
              'Am letzten Wochenende bin ich mit meinen Freunden an den See gefahren. Wir haben zusammen gegrillt und sind viel geschwommen. Das Wochenende war toll, weil das Wetter sonnig war.',
            sampleResponseFr:
              'Le week-end dernier, je suis allé au lac avec mes amis. Nous avons fait un barbecue ensemble et avons beaucoup nagé. Le week-end était génial parce que le temps était ensoleillé.',
            checklist: [
              'J’ai utilisé le Perfekt avec sein (bin gefahren) et haben (habe gemacht)',
              'J’ai justifié mon ressenti avec « weil » et le verbe conjugué à la fin',
              'J’ai vérifié les prépositions au Dativ (mit meinen Freunden)',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'exam_b1',
    level: 'B1',
    title: 'Examen blanc B1 — Intermédiaire',
    subtitle: 'Évaluation complète originale inspirée du niveau CECRL B1 (Lesen, Hören, Schreiben, Sprechen)',
    totalDurationMinutes: 50,
    passingScorePercent: 60,
    sections: [
      {
        id: 'lesen',
        title: 'Teil 1 : Lesen (Compréhension écrite)',
        instructions: 'Lisez l’article et répondez aux questions d’analyse.',
        durationMinutes: 15,
        questions: [
          {
            id: 'ex_b1_r1',
            type: 'reading_comprehension',
            topic: 'Compréhension écrite B1',
            passage:
              'Immer mehr Universitäten bieten heute digitale Vorlesungen an. Obwohl viele Studierende diese Flexibilität schätzen, betonen Dozenten, dass der persönliche Austausch im Hörsaal nicht vollständig ersetzt werden kann. Deshalb setzen viele Hochschulen auf kombinierte Formate.',
            prompt: 'Quelle est la position des enseignants (Dozenten) dans ce texte ?',
            options: [
              'Les échanges en présentiel restent irremplaçables malgré les avantages du numérique.',
              'Les cours numériques doivent remplacer tous les amphithéâtres.',
              'Les étudiants détestent la flexibilité numérique.',
              'Les universités arrêtent les cours en ligne.',
            ],
            correctAnswer: 'Les échanges en présentiel restent irremplaçables malgré les avantages du numérique.',
            explanation: '« ..., dass der persönliche Austausch im Hörsaal nicht vollständig ersetzt werden kann. »',
          },
          {
            id: 'ex_b1_r2',
            type: 'reading_comprehension',
            topic: 'Compréhension écrite B1',
            passage:
              'Nachdem Julia ihr Praktikum in einem Berliner Start-up abgeschlossen hatte, erhielt sie sofort ein Angebot für eine Festanstellung.',
            prompt: 'Dans quel ordre les événements se sont-ils produits ?',
            options: [
              'Julia a d’abord terminé son stage, puis elle a reçu une offre d’embauche.',
              'Julia a reçu l’offre avant de commencer son stage.',
              'Julia a refusé le stage à Berlin.',
              'Julia cherche encore un stage.',
            ],
            correctAnswer: 'Julia a d’abord terminé son stage, puis elle a reçu une offre d’embauche.',
            explanation: 'nachdem + Plusquamperfekt (abgeschlossen hatte) marque l’antériorité.',
          },
        ],
      },
      {
        id: 'hoeren',
        title: 'Teil 2 : Hören (Compréhension orale)',
        instructions: 'Écoutez les extraits et répondez avec précision.',
        durationMinutes: 12,
        questions: [
          {
            id: 'ex_b1_h1',
            type: 'listening_comprehension',
            topic: 'Compréhension orale B1',
            prompt: 'Pourquoi l’événement a-t-il été déplacé à l’intérieur ?',
            audioText: 'Wegen des unerwartet starken Regens findet das Konzert heute nicht im Park, sondern in der Stadthalle statt.',
            options: [
              'À cause d’une forte pluie imprévue',
              'Parce que la salle du parc était en travaux',
              'À cause d’une grève des musiciens',
              'Parce qu’il y avait trop de spectateurs',
            ],
            correctAnswer: 'À cause d’une forte pluie imprévue',
            explanation: 'Wegen des unerwartet starken Regens.',
          },
          {
            id: 'ex_b1_h2',
            type: 'listening_comprehension',
            topic: 'Compréhension orale B1',
            prompt: 'Que ferait l’orateur s’il avait une semaine de vacances supplémentaires ?',
            audioText: 'Wenn ich noch eine Woche Urlaub hätte, würde ich mit dem Fahrrad entlang der Donau fahren.',
            options: [
              'Il ferait du vélo le long du Danube.',
              'Il resterait à la maison pour lire.',
              'Il prendrait l’avion pour l’Espagne.',
              'Il travaillerait sur un nouveau projet.',
            ],
            correctAnswer: 'Il ferait du vélo le long du Danube.',
            explanation: 'würde ich mit dem Fahrrad entlang der Donau fahren.',
          },
        ],
      },
      {
        id: 'schreiben',
        title: 'Teil 3 : Schreiben (Expression écrite)',
        instructions: 'Rédigez la lettre formelle B1 en soignant les structures et la politesse.',
        durationMinutes: 15,
        writingPrompt: WRITING_PROMPTS[2],
      },
      {
        id: 'sprechen',
        title: 'Teil 4 : Sprechen (Pratique orale guidée)',
        instructions: 'Présentez brièvement votre opinion sur la protection de l’environnement au quotidien.',
        durationMinutes: 8,
        speakingTasks: [
          {
            id: 'sp_b1_1',
            promptFr: 'Donnez votre avis sur ce que chacun peut faire pour protéger l’environnement (transport, recyclage, énergie).',
            contextDe: 'Meinungsäußerung Umweltschutz (B1)',
            sampleResponseDe:
              'Meiner Meinung nach kann jeder etwas für die Umwelt tun. Ich benutze oft öffentliche Verkehrsmittel, um weniger CO2 zu verursachen. Außerdem sollte man im Alltag Plastik vermeiden und Energie sparen.',
            sampleResponseFr:
              'À mon avis, chacun peut faire quelque chose pour l’environnement. J’utilise souvent les transports en commun afin de produire moins de CO2. De plus, on devrait éviter le plastique au quotidien et économiser l’énergie.',
            checklist: [
              'J’ai exprimé mon opinion avec « Meiner Meinung nach »',
              'J’ai utilisé « um...zu » pour expliquer un objectif écologique',
              'J’ai donné un conseil avec « man sollte... » (Konjunktiv II)',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'exam_b2',
    level: 'B2',
    title: 'Examen blanc B2 — Indépendant avancé',
    subtitle: 'Évaluation complète originale inspirée du niveau CECRL B2 (Lesen, Hören, Schreiben, Sprechen)',
    totalDurationMinutes: 60,
    passingScorePercent: 60,
    sections: [
      {
        id: 'lesen',
        title: 'Teil 1 : Lesen (Compréhension écrite)',
        instructions: 'Analysez les textes académiques et journalistiques B2.',
        durationMinutes: 18,
        questions: [
          {
            id: 'ex_b2_r1',
            type: 'reading_comprehension',
            topic: 'Compréhension écrite B2',
            passage:
              'Die Verbreitung künstlicher Intelligenz im Bildungswesen wird kontrovers diskutiert. Während Befürworter argumentieren, dass individuelle Lernpfade die Effizienz steigern, warnen Kritiker vor einer abnehmenden Eigenständigkeit der Lernenden. Entscheidend sei daher, so die Bildungsforscherin Dr. Klein, eine bewusste Integration in den Unterricht.',
            prompt: 'Que recommande la chercheuse Dr. Klein selon le texte ?',
            options: [
              'Une intégration réfléchie et encadrée de l’IA dans l’enseignement.',
              'L’interdiction totale de l’IA à l’école.',
              'Le remplacement des enseignants par des logiciels.',
              'La suppression des examens écrits.',
            ],
            correctAnswer: 'Une intégration réfléchie et encadrée de l’IA dans l’enseignement.',
            explanation: '« Entscheidend sei daher ... eine bewusste Integration in den Unterricht. » (Konjunktiv I : sei).',
          },
          {
            id: 'ex_b2_r2',
            type: 'reading_comprehension',
            topic: 'Compréhension écrite B2',
            passage:
              'Je konsequenter Unternehmen auf erneuerbare Energien umsteigen, desto unabhängiger werden sie von schwankenden Rohstoffpreisen. Diese Umstellung lässt sich jedoch nur durch gezielte Investitionen realisieren.',
            prompt: 'Quel lien logique est exprimé dans la première phrase ?',
            options: [
              'Plus les entreprises passent aux énergies renouvelables, plus elles deviennent indépendantes des prix des matières premières.',
              'Bien que les entreprises investissent, elles restent dépendantes.',
              'Les prix des matières premières empêchent toute transition.',
              'Les énergies renouvelables sont réservées aux particuliers.',
            ],
            correctAnswer: 'Plus les entreprises passent aux énergies renouvelables, plus elles deviennent indépendantes des prix des matières premières.',
            explanation: 'Structure proportionnelle « Je ... desto ... ».',
          },
        ],
      },
      {
        id: 'hoeren',
        title: 'Teil 2 : Hören (Compréhension orale)',
        instructions: 'Écoutez attentivement les exposés et interviews B2.',
        durationMinutes: 15,
        questions: [
          {
            id: 'ex_b2_h1',
            type: 'listening_comprehension',
            topic: 'Compréhension orale B2',
            prompt: 'Quelle affirmation correspond au discours rapporté du directeur ?',
            audioText: 'Der Geschäftsführer betonte in der Pressekonferenz, die Arbeitsplätze im Werk seien langfristig gesichert.',
            options: [
              'Les emplois de l’usine sont garantis à long terme.',
              'L’usine va réduire ses effectifs l’année prochaine.',
              'La conférence de presse a été annulée.',
              'Les salaires ont été réduits.',
            ],
            correctAnswer: 'Les emplois de l’usine sont garantis à long terme.',
            explanation: 'seien langfristig gesichert (Konjunktiv I de sein + Zustandspassiv).',
          },
          {
            id: 'ex_b2_h2',
            type: 'listening_comprehension',
            topic: 'Compréhension orale B2',
            prompt: 'Pourquoi la réforme proposée suscite-t-elle des critiques ?',
            audioText: 'Trotz der versprochenen Entlastung befürchten viele Betriebe, dass der bürokratische Aufwand weiter zunimmt.',
            options: [
              'Les entreprises craignent une augmentation de la bureaucratie.',
              'Les entreprises demandent plus de bureaucratie.',
              'La réforme est entrée en vigueur trop tôt.',
              'Personne n’est concerné par cette loi.',
            ],
            correctAnswer: 'Les entreprises craignent une augmentation de la bureaucratie.',
            explanation: 'dass der bürokratische Aufwand weiter zunimmt.',
          },
        ],
      },
      {
        id: 'schreiben',
        title: 'Teil 3 : Schreiben (Expression écrite)',
        instructions: 'Rédigez une prise de position structurée de niveau B2.',
        durationMinutes: 17,
        writingPrompt: WRITING_PROMPTS[3],
      },
      {
        id: 'sprechen',
        title: 'Teil 4 : Sprechen (Pratique orale guidée)',
        instructions: 'Structurez un court exposé argumentatif B2 en pesant le pour et le contre.',
        durationMinutes: 10,
        speakingTasks: [
          {
            id: 'sp_b2_1',
            promptFr: 'Exposez les avantages et les risques de l’intelligence artificielle au travail, puis concluez.',
            contextDe: 'Vortrag & Stellungnahme (B2)',
            sampleResponseDe:
              'Einerseits ermöglicht künstliche Intelligenz eine enorme Zeitersparnis, indem Routineaufgaben automatisiert werden. Andererseits lässt sich nicht leugnen, dass Fragen zum Datenschutz sowie zur Arbeitsplatzsicherheit entstehen. Zusammenfassend bin ich überzeugt, dass wir klare Regeln brauchen, sodass der Mensch stets die Kontrolle behält.',
            sampleResponseFr:
              'D’une part, l’intelligence artificielle permet un énorme gain de temps en automatisant les tâches routinières. D’autre part, on ne peut nier que des questions sur la protection des données et la sécurité de l’emploi se posent. En résumé, je suis convaincu qu’il nous faut des règles claires afin que l’humain garde toujours le contrôle.',
            checklist: [
              'J’ai structuré mon propos avec « Einerseits ... Andererseits ... Zusammenfassend »',
              'J’ai utilisé au moins une structure B2 (indem, sodass, sich lassen + Inf.)',
              'J’ai conclu par une prise de position argumentée',
            ],
          },
        ],
      },
    ],
  },
];
