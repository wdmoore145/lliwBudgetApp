// Picks an icon for a subcategory from the words in its name.
// The first matching row wins, so specific words sit above general ones.
// Each pattern matches from the start of a word ("grocer" matches "Groceries").
const ICON_RULES = [
  [/\b(pet|dog|vet\b|puppy)/i, '🐶'],
  [/\b(cat|cats|kitten|litter)\b/i, '🐱'],
  [/\b(grocer|supermarket|produce)/i, '🛒'],
  [/\b(coffee|cafe|café|starbucks)/i, '☕'],
  [/\b(alcohol|beer|bars?\b|drinks?\b|liquor|wine)/i, '🍺'],
  [/\b(fast food|takeout|take out|doordash|uber eats)/i, '🍔'],
  [/\b(restaurant|eating|dining|dinner|lunch|food|meal|snack)/i, '🍽️'],
  [/\b(gas|fuel|petrol)\b/i, '⛽'],
  [/\b(parking|tolls?\b)/i, '🅿️'],
  [/\b(uber|lyft|taxi|bus\b|train|transit|subway)/i, '🚌'],
  [/\b(travel|vacation|trip|flight|hotel|airbnb)/i, '✈️'],
  [/\b(phone|mobile|cell)/i, '📱'],
  [/\b(internet|wi-?fi|cable)/i, '🌐'],
  [/\b(electric|power|energy|utilit)/i, '💡'],
  [/\b(water|sewer)/i, '💧'],
  [/\b(trash|garbage|recycl)/i, '🗑️'],
  [/\b(insurance)/i, '🛡️'],
  [/\b(car|cars|auto|vehicle|truck|oil change|tires?|maintenance|transport\w*)\b/i, '🚗'],
  [/\b(rent|mortgage|house|housing|home|apartment|hoa)\b/i, '🏠'],
  [/\b(furniture|decor)/i, '🛋️'],
  [/\b(repair|tool|hardware)/i, '🔧'],
  [/\b(clean|laundry|household|toiletr)/i, '🧺'],
  [/\b(gym|fitness|workout|sport)/i, '🏋️'],
  [/\b(doctor|medical|medicine|health|dental|dentist|pharmacy|prescription|therapy)/i, '💊'],
  [/\b(hair|barber|beauty|makeup|skin|personal care|self care)/i, '💈'],
  [/\b(cloth|shoe|apparel)/i, '👕'],
  [/\b(gift|present|birthday|christmas|holiday)/i, '🎁'],
  [/\b(charity|donat|tithe|church|giving)/i, '🤝'],
  [/\b(netflix|stream|subscription|movie|tv\b|hulu|disney)/i, '📺'],
  [/\b(music|spotify|concert)/i, '🎵'],
  [/\b(game|gaming|xbox|playstation|steam)/i, '🎮'],
  [/\b(book|school|tuition|education|student|class|course)/i, '📚'],
  [/\b(baby|kids?\b|child|daycare)/i, '🧸'],
  [/\b(invest|stock|retire|401k|ira\b|roth)/i, '📈'],
  [/\b(saving|emergency|fund)/i, '🐷'],
  [/\b(debt|loan|credit|card|payment)/i, '💳'],
  [/\b(tax)/i, '🧾'],
  [/\b(fun|entertainment|hobb|date|going out|event)/i, '🎉'],
  [/\b(shop|amazon|misc|other|stuff)/i, '🛍️'],
];

// Returns an emoji, or the name's first letter when nothing matches.
export function getIcon(name) {
  const text = (name || '').trim();
  const rule = ICON_RULES.find(([pattern]) => pattern.test(text));
  if (rule) return rule[1];
  return text ? [...text][0].toUpperCase() : '?';
}
