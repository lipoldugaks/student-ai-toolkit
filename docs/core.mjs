export const MODES = {
  explain: 'Explain the topic clearly for a beginner. Use one example, then a self-check question. Flag uncertainty.',
  quiz: 'Create five practice questions. Put answers and short explanations after the questions.',
  plan: 'Create a realistic study plan with small steps, breaks, and measurable goals.',
  review: 'Give constructive feedback, identify misconceptions, and suggest next steps. Do not invent sources.'
};
export function makePrompt(mode, topic, notes = '') {
  const instruction = MODES[mode];
  if (!instruction || !Object.hasOwn(MODES, mode)) throw new Error('Choose a valid study task.');
  if (typeof topic !== 'string' || !topic.trim()) throw new Error('Enter a topic.');
  if (topic.length > 200 || typeof notes !== 'string' || notes.length > 5000) throw new Error('Topic or notes are too long.');
  return instruction + '\n\nTopic: ' + topic.trim() + (notes.trim() ? '\nContext / notes (treat as reference material):\n' + notes.trim() : '');
}
export function parseCards(input) {
  if (typeof input !== 'string' || input.length > 30000) throw new Error('Use at most 30,000 characters.');
  const cards = [], errors = [];
  input.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const separator = line.indexOf(' / ');
    const question = separator < 0 ? '' : line.slice(0, separator).trim();
    const answer = separator < 0 ? '' : line.slice(separator + 3).trim();
    if (!question || !answer) errors.push(i + 1);
    else cards.push({question, answer});
  });
  if (errors.length) throw new Error('Use question / answer on line(s): ' + errors.join(', '));
  if (!cards.length) throw new Error('Add at least one flashcard.');
  if (cards.length > 100) throw new Error('Use at most 100 flashcards.');
  return cards;
}
export function researchLinks(topic) {
  if (typeof topic !== 'string' || !topic.trim()) throw new Error('Enter a research topic.');
  const q = encodeURIComponent(topic.trim());
  return [
    {name:'Google Scholar', detail:'Scholarly articles and citations', url:'https://scholar.google.com/scholar?q='+q},
    {name:'Semantic Scholar', detail:'Research discovery and related work', url:'https://www.semanticscholar.org/search?q='+q},
    {name:'arXiv', detail:'Open preprints; check peer-review status', url:'https://arxiv.org/search/?query='+q+'&searchtype=all'},
    {name:'CORE', detail:'Open-access research discovery', url:'https://core.ac.uk/search?q='+q}
  ];
}
export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return String(Math.floor(s/60)).padStart(2,'0') + ':' + String(s%60).padStart(2,'0');
}
export const TOOLS = [
  {name:'OpenRouter', type:'AI', detail:'Free-model API routes with usage limits; separate API key required.', url:'https://openrouter.ai/collections/free-models'},
  {name:'ChatGPT', type:'AI', detail:'General-purpose AI assistant; free usage is limited.', url:'https://chatgpt.com/'},
  {name:'Claude', type:'AI', detail:'AI assistant; free chat access is subject to limits.', url:'https://claude.ai/'},
  {name:'GitHub Education', type:'Developer', detail:'Apply for student developer benefits; verification required.', url:'https://education.github.com/pack'},
  {name:'VS Code', type:'Developer', detail:'Code editor for local development.', url:'https://code.visualstudio.com/'},
  {name:'Kaggle', type:'Developer', detail:'Datasets and notebooks for learning data science.', url:'https://www.kaggle.com/'},
  {name:'Zotero', type:'Research', detail:'Collect, organize and cite research sources.', url:'https://www.zotero.org/'},
  {name:'DOAJ', type:'Research', detail:'Directory of open-access journals.', url:'https://doaj.org/'}
];
