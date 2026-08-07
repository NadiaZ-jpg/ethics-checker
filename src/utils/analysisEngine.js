export const analyzeText = async (text, context, university = 'Standard Național') => {
  // Simulate network delay for AI processing
  await new Promise(resolve => setTimeout(resolve, 2500));

  const results = [];
  const highlights = [];
  const lowerText = text.toLowerCase();

  // Keyword-based heuristics to simulate AI detection

  if (context === 'academic') {
    // 1. AI-Giagiarism (Undeclared AI)
    const hasAIDeclaration = lowerText.includes('chatgpt') || lowerText.includes('folosind ia') || lowerText.includes('generat de') || lowerText.includes('metodologie');
    if (!hasAIDeclaration) {
      results.push({
        id: 'ai-decl',
        title: 'Plagiat IA (Nedeclarat)',
        description: 'Nu s-a detectat nicio declarație metodologică privind utilizarea IA. Dacă textul conține secțiuni generate automat, aceasta reprezintă fraudă academică conform reglementărilor universitare.',
        status: 'danger',
        solution: 'Adăugați o declarație clară în secțiunea <b>Metodologie</b>.<br/><br/><b>Exemplu APA:</b><br/><i>"Pentru a genera idei și a structura acest document a fost utilizat OpenAI ChatGPT (versiunea GPT-4; OpenAI, 2023)."</i><br/><br/>👉 Consultați ghidurile oficiale: <br/>- <a href="https://apastyle.apa.org/blog/how-to-cite-chatgpt" target="_blank" style="color:var(--primary-color)">Ghidul APA pentru citarea ChatGPT</a><br/>- <a href="https://style.mla.org/citing-generative-ai/" target="_blank" style="color:var(--primary-color)">Ghidul MLA pentru Inteligență Artificială</a>.'
      });
    } else {
       results.push({
        id: 'ai-decl',
        title: 'Declarație IA Detectată',
        description: 'S-au găsit mențiuni posibile privind utilizarea asistenților IA în metodologie. Asigurați-vă că respectați ghidurile instituționale.',
        status: 'success',
        solution: 'Asigurați-vă că ați inclus: (1) Numele instrumentului (ex: ChatGPT), (2) Compania dezvoltatoare (ex: OpenAI), (3) Data/Versiunea folosită și (4) Modul exact în care ați utilizat rezultatul generat în textul lucrării. <a href="https://apastyle.apa.org/blog/how-to-cite-chatgpt" target="_blank" style="color:var(--primary-color)">Verificați standardul APA</a>.'
      });
      // Highlight the declaration keywords
      ['chatgpt', 'folosind ia', 'generat de'].forEach(kw => {
        const regex = new RegExp(kw, 'gi');
        const matches = text.match(regex);
        if (matches) matches.forEach(m => highlights.push({ 
          text: m, 
          status: 'success',
          title: 'Declarație IA',
          rule: `Regulament Comisia de Etică - ${university}`,
          solution: `Excelent. Pentru a fi perfect acoperit conform ghidului ${university}, fraza trebuie să menționeze exact: Numele AI, versiunea, și capitolele/ideile structurate.`
        }));
      });
    }

    // 2. Limbaj și Stil Academic (Persoana I)
    const hasFirstPerson = lowerText.match(/\b(eu cred|am analizat|am demonstrat|părerea mea|consider că)\b/g);
    if (hasFirstPerson) {
      results.push({
        id: 'academic-tone',
        title: 'Limbaj Neacademic (Subiectivism)',
        description: `S-au detectat expresii la persoana I ("${hasFirstPerson[0]}"). Lucrările științifice cer obiectivitate și neutralitate.`,
        status: 'warning',
        solution: 'Evitați pronumele la persoana I singular. Folosiți <b>forma impersonală</b> sau pasivă.<br/><br/>❌ <i>"Eu cred că fenomenul..."</i><br/>✅ <i>"Se observă că fenomenul..."</i>'
      });
      const fpRegex = /\b(eu cred|am analizat|am demonstrat|părerea mea|consider că)\b/gi;
      const matches = text.match(fpRegex);
      if (matches) matches.forEach(m => highlights.push({ 
        text: m, 
        status: 'warning',
        title: 'Subiectivism (Limbaj Neacademic)',
        rule: `Ghid Redactare - ${university}`,
        solution: 'Ștergeți pronumele personal. În loc de "Eu am demonstrat", scrieți: "Prezenta lucrare demonstrează".',
        replacement: '[Se observă că]'
      }));
    } else {
       results.push({
        id: 'academic-tone',
        title: 'Obiectivitate și Neutralitate',
        description: 'Textul pare să respecte stilul academic impersonal, fără expresii subiective evidente.',
        status: 'success',
        solution: `Continuați conform standardelor ${university}. Asigurați-vă că termenii sunt definiți clar.`
      });
    }

    // Determine specific citation preference based on university name
    let citationPreference = 'Sistemul Harvard (în text) sau Tradițional (Note de subsol)';
    if (university.includes('Economice') || university.includes('Medicină') || university.includes('Politehnica') || university.includes('Tehnică')) {
      citationPreference = 'Sistemul Harvard (Autor, An, Pag) sau Sistemul numeric (ex: Vancouver/IEEE)';
    } else if (university.includes('București') || university.includes('Babeș') || university.includes('Cuza')) {
      citationPreference = 'Note de subsol obligatorii la Uman/Drept, sau Harvard la Științe Sociale';
    }

    // 3. Reguli de Citare și Plagiat (Turnitin / Sistemantiplagiat.ro)
    const quoteRegex = /["„][^"”]+["”]/g;
    const quotes = text.match(quoteRegex);
    const hasQuotes = quotes && quotes.length > 0;
    const hasCitation = lowerText.match(/\([a-z-A-Z\s]+,\s*[0-9]{4}\)/) || lowerText.match(/\[[0-9]+\]/);
    
    if (hasQuotes && !hasCitation) {
      results.push({
        id: 'direct-quote',
        title: 'Posibil Plagiat Copy-Paste (Citate fără sursă)',
        description: `La ${university}, necitarea directă atrage un coeficient de plagiat uriaș și anularea lucrării.`,
        status: 'danger',
        solution: `Orice citat textual <b>trebuie însoțit de referință</b>.<br/>Se aplică ${citationPreference}.`
      });
      // Highlight the quotes that lack citation
      quotes.forEach(q => highlights.push({ 
        text: q, 
        status: 'danger',
        title: 'Posibil Plagiat (Citat nedeclarat)',
        rule: `Regulament Anti-Plagiat - ${university}`,
        solution: `Introduceți referința conform ghidului ales! Recomandat pentru profilul dvs.: ${citationPreference}.`,
        replacement: `${q} [Adăugați referința aici]`
      }));
    } else {
       results.push({
        id: 'plagiarism-check',
        title: `Raport Similitudine - ${university}`,
        description: 'Universitățile analizează Coeficientul 1 (procentul de fraze de 5 cuvinte identice) și Coeficientul 2 (fraze de 25 de cuvinte identice).',
        status: 'warning',
        solution: `<b>Atenție la pragul admis de ${university}:</b><br/>De obicei sub 5% pentru Coeficientul 2. Reformulați profund textele (nu doar schimbând 2-3 cuvinte).`
      });
    }

    // 4. Formatare Standard Academică
    results.push({
      id: 'academic-format',
      title: 'Verificare Formatare Standard',
      description: 'Asigurați-vă că documentul respectă regulile de tehnoredactare înainte de printare/predare.',
      status: 'warning',
      solution: `<b>Checklist cerut la Secretariatul ${university}:</b><br/><ul><li>Font: Times New Roman, 12 pt. (sau 10 pt. la notele de subsol).</li><li>Spațiere: 1.5 rânduri.</li><li>Aliniere: Justify.</li><li>Bibliografia completă la final.</li></ul>`
    });

    // Social media citation logic
    const hasSocialMedia = lowerText.includes('tiktok') || lowerText.includes('reddit') || lowerText.includes('podcast');
    const hasFormalCitation = lowerText.includes('[user id]') || lowerText.includes('url') || lowerText.includes('https://');
    
    if (hasSocialMedia && !hasFormalCitation) {
      results.push({
        id: 'social-cite',
        title: 'Citare Incompletă Surse Web',
        description: `Ați menționat platforme web, dar lipsesc formatele stricte cerute de ${university}.`,
        status: 'danger',
        solution: 'Formatați citarea corect. Exemplu: Nume Autor. Titlul postării. Platforma. URL (Data accesării: 12.05.2024).'
      });
      // Highlight social media terms
      ['tiktok', 'reddit', 'podcast'].forEach(kw => {
        const regex = new RegExp(kw, 'gi');
        const matches = text.match(regex);
        if (matches) matches.forEach(m => highlights.push({ 
          text: m, 
          status: 'danger',
          title: 'Sursă Web Nedeclarată',
          rule: `Norme Citare Online - ${university}`,
          solution: 'Scrieți în Bibliografie: Nume Autor. Titlu. Nume rețea. URL complet și, FOARTE IMPORTANT, adăugați: "Accesat la data de: [ZZ.LL.AAAA]".',
          replacement: `${m} [Sursă: Nume Autor, URL, Data accesării]`
        }));
      });
    }

  } else if (context === 'creative') {
    // 1. AI Synthesis vs Original Creation
    const repetitivePhrasing = lowerText.includes('în concluzie') || lowerText.includes('este important de menționat') || lowerText.includes('acest aspect subliniază');
    if (repetitivePhrasing) {
      results.push({
        id: 'ai-synth',
        title: 'Risc de Sintetizare IA (Lipsă Amprentă)',
        description: 'Textul prezintă tipare repetitive specifice conținutului generat de IA. Etic, publicul consideră lipsa de "voce branduită" o înșelăciune.',
        status: 'warning',
        solution: 'Folosiți IA doar pentru structură sau schelet. Rescrieți frazele marcate adăugând unghiul dumneavoastră personal, experiențe proprii sau umor specific brandului.'
      });
      ['în concluzie', 'este important de menționat', 'acest aspect subliniază'].forEach(kw => {
        const regex = new RegExp(kw, 'gi');
        const matches = text.match(regex);
        if (matches) matches.forEach(m => highlights.push({ 
          text: m, 
          status: 'warning',
          title: 'Sintetizare IA (Clișeu)',
          rule: 'Originalitate și Reputație Brand',
          solution: 'Ștergeți complet această frază tipică roboților. Înlocuiți-o cu o experiență personală: "De exemplu, săptămâna trecută am încercat exact asta și..."',
          replacement: '[Din propria experiență, am observat că...]'
        }));
      });
    } else {
      results.push({
        id: 'ai-synth',
        title: 'Originalitate și Voce',
        description: 'Structura textului pare fluidă și originală, reducând riscul de a fi etichetat drept "sintetizare din IA".',
        status: 'success',
        solution: 'Continuați să vă mențineți stilul unic. Puteți folosi instrumente anti-plagiat sau detectoare IA pentru o verificare dublă înainte de publicare.'
      });
    }

    // 2. Unethical Aggregation
    const translationRisk = lowerText.includes('viral') || lowerText.includes('thread') || lowerText.includes('infografic');
    const hasCredit = lowerText.includes('@') || lowerText.includes('sursa:') || lowerText.includes('credit:');
    
    if (translationRisk && !hasCredit) {
      results.push({
        id: 'agg',
        title: 'Agregare Neetică (Reciclare Social Media)',
        description: 'S-au detectat termeni asociați cu trenduri social media fără tag-uri vizibile sau link-uri directe. Asigurați-vă că oferiți credit autorului original.',
        status: 'danger',
        solution: 'Adăugați un tag clar (ex: "Idee originală de @username" sau "Sursa: [Link]") la începutul sau sfârșitul materialului dumneavoastră.'
      });
      ['viral', 'thread', 'infografic'].forEach(kw => {
        const regex = new RegExp(kw, 'gi');
        const matches = text.match(regex);
        if (matches) matches.forEach(m => highlights.push({ 
          text: m, 
          status: 'danger',
          title: 'Agregare Neetică (Furt de conținut)',
          rule: 'Drepturi de Autor (Copyright) și Etica Media',
          solution: 'Pentru a fi acoperit legal, scrieți exact așa la finalul textului: "Sursă informații: [Link către autorul original]" sau etichetați-l (@NumeAutor) direct în text.',
          replacement: `${m} [Sursă originală: @NumeAutor / URL]`
        }));
      });
    } else {
       results.push({
        id: 'agg',
        title: 'Atribuire Social Media',
        description: 'Nu s-au detectat semne clare de agregare neetică sau au fost găsite tag-uri/credite.',
        status: 'success',
        solution: 'Verificați ca tag-urile @username să fie hiperlink-uri corecte (să ducă la profilul creatorului), nu doar text simplu.'
      });
    }

    // 3. Fake News Amplification
    results.push({
      id: 'fakenews',
      title: 'Verificare Fake News (Clickbait)',
      description: 'Orice știre preluată din surse obscure trebuie atribuită ("Conform publicației X..."). Lipsa atribuirii vă face complice la dezinformare.',
      status: 'warning',
      solution: 'Dacă prezentați o informație șocantă, specificați clar cine a raportat-o prima dată. Dacă sursa nu are un standard editorial cunoscut, menționați acest lucru publicului.'
    });
  }

  // Calculate overall score
  const dangers = results.filter(r => r.status === 'danger').length;
  const warnings = results.filter(r => r.status === 'warning').length;
  
  let score = 100 - (dangers * 25) - (warnings * 10);
  score = Math.max(0, score); // cap at 0
  
  // Sort highlights by length descending
  highlights.sort((a, b) => b.text.length - a.text.length);
  
  return {
    score,
    results,
    highlights
  };
};
