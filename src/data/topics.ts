import type { WritingTopic } from '../types.ts';

export const SPROUT_IMAGE_URL = '/src/assets/images/sprout_mascot_1795741923214.jpg';

export const TOPICS: WritingTopic[] = [
  {
    id: 'favorite-food',
    title: 'My Favorite Food',
    subtitle: 'Write 4–5 short sentences about a food you love.',
    cards: [
      {
        key: 'food',
        question: 'What food?',
        questionKo: '무슨 음식인가요?',
        placeholder: 'pizza, bibimbap, kimchi...',
        quickWords: ['pizza', 'bibimbap', 'kimchi', 'tteokbokki', 'ramen', 'chicken'],
        imageUrl: '/src/assets/images/card_what_food_1795741922615.jpg',
        imageAlt: 'Illustrated bowl of bibimbap, pizza slice, and tteokbokki on a wooden table',
      },
      {
        key: 'taste',
        question: 'How does it taste?',
        questionKo: '어떤 맛인가요?',
        placeholder: 'sweet, spicy, salty, yummy...',
        quickWords: ['sweet', 'spicy', 'salty', 'yummy', 'hot', 'fresh'],
        imageUrl: '/src/assets/images/card_taste_1795741924805.jpg',
        imageAlt: 'Illustrated flavors: sweet strawberry, spicy chili, salty pretzel, and melted cheese',
      },
      {
        key: 'when',
        question: 'When do you eat it?',
        questionKo: '언제 먹나요?',
        placeholder: 'for lunch, on weekends...',
        quickWords: ['for lunch', 'for dinner', 'on weekends', 'on Sundays', 'after school'],
        imageUrl: '/src/assets/images/card_when_1795741926005.jpg',
        imageAlt: 'Sunny weekend dining table with a wall clock and calendar by the window',
      },
      {
        key: 'why',
        question: 'Why do you like it?',
        questionKo: '왜 좋아하나요?',
        placeholder: 'it has cheese, it is healthy...',
        quickWords: ['it is healthy', 'it has lots of cheese', 'it is warm', 'I eat it with my family'],
        imageUrl: '/src/assets/images/card_why_1795741926043.jpg',
        imageAlt: 'Happy children enjoying a warm, delicious meal together',
      },
    ],
    level1Frame:
      'My favorite food is ___. It tastes ___. I eat it ___. I like it because ___.',
    level2WordBank: [
      {
        groupLabel: 'Taste words',
        words: ['sweet', 'spicy', 'salty', 'yummy', 'fresh', 'hot'],
      },
      {
        groupLabel: 'Time words',
        words: ['for lunch', 'for dinner', 'on weekends', 'on Sundays', 'with my family'],
      },
      {
        groupLabel: 'Connectors',
        words: ['and', 'because'],
      },
    ],
    level3Checklist: [
      {
        id: 'food',
        label: 'Food name',
        keywords: ['favorite', 'food', 'pizza', 'bibimbap', 'kimchi', 'tteokbokki', 'ramen', 'chicken', 'pasta', 'rice', 'noodle', 'cake', 'soup', 'burger', 'curry', 'sushi', 'bulgogi', 'kimbap', 'gimbap', 'fruit', 'apple', 'bread', 'eat'],
      },
      {
        id: 'taste',
        label: 'Taste',
        keywords: ['taste', 'tastes', 'sweet', 'spicy', 'salty', 'yummy', 'delicious', 'sour', 'hot', 'cold', 'crispy', 'soft', 'fresh', 'good', 'great'],
      },
      {
        id: 'reason',
        label: 'Reason (because)',
        keywords: ['because', 'like it', 'love it', 'healthy', 'cheese', 'family', 'happy', 'fun'],
      },
    ],
    sampleParagraph:
      'My favorite food is bibimbap. It has rice, vegetables, and an egg. It tastes a little spicy. I eat it with my family on Sundays. I like it because it is healthy and yummy.',
  },
  {
    id: 'favorite-snack',
    title: 'My Favorite Snack',
    subtitle: 'Practice your next level! Write 4–5 sentences about a snack you enjoy.',
    cards: [
      {
        key: 'food',
        question: 'What snack?',
        questionKo: '무슨 간식인가요?',
        placeholder: 'ice cream, cookies, grapes...',
        quickWords: ['ice cream', 'cookies', 'strawberries', 'popcorn', 'pancakes', 'yogurt'],
        imageUrl: '/src/assets/images/card_what_food_1795741922615.jpg',
        imageAlt: 'Favorite foods and snacks on a wooden table',
      },
      {
        key: 'taste',
        question: 'How does it taste?',
        questionKo: '어떤 맛인가요?',
        placeholder: 'sweet, crispy, cold, yummy...',
        quickWords: ['sweet', 'crispy', 'cold', 'soft', 'yummy', 'salty'],
        imageUrl: '/src/assets/images/card_taste_1795741924805.jpg',
        imageAlt: 'Flavors illustration',
      },
      {
        key: 'when',
        question: 'When do you eat it?',
        questionKo: '언제 먹나요?',
        placeholder: 'after school, in the afternoon...',
        quickWords: ['after school', 'in the afternoon', 'on weekends', 'with my friends'],
        imageUrl: '/src/assets/images/card_when_1795741926005.jpg',
        imageAlt: 'Sunny table with clock and calendar',
      },
      {
        key: 'why',
        question: 'Why do you like it?',
        questionKo: '왜 좋아하나요?',
        placeholder: 'it makes me happy, it is sweet...',
        quickWords: ['it makes me happy', 'it is sweet and cold', 'I share it with friends', 'it gives me energy'],
        imageUrl: '/src/assets/images/card_why_1795741926043.jpg',
        imageAlt: 'Children enjoying snacks together',
      },
    ],
    level1Frame:
      'My favorite snack is ___. It tastes ___. I eat it ___. I like it because ___.',
    level2WordBank: [
      {
        groupLabel: 'Taste words',
        words: ['sweet', 'crispy', 'cold', 'soft', 'salty', 'yummy'],
      },
      {
        groupLabel: 'Time words',
        words: ['after school', 'in the afternoon', 'on weekends', 'with my friends'],
      },
      {
        groupLabel: 'Connectors',
        words: ['and', 'because'],
      },
    ],
    level3Checklist: [
      {
        id: 'food',
        label: 'Snack name',
        keywords: ['snack', 'favorite', 'ice cream', 'cookie', 'cookies', 'fruit', 'chip', 'chips', 'popcorn', 'bread', 'cake', 'chocolate', 'strawberry', 'strawberries', 'eat'],
      },
      {
        id: 'taste',
        label: 'Taste',
        keywords: ['taste', 'tastes', 'sweet', 'crispy', 'cold', 'soft', 'salty', 'yummy', 'delicious', 'good'],
      },
      {
        id: 'reason',
        label: 'Reason (because)',
        keywords: ['because', 'like it', 'happy', 'energy', 'share', 'friends'],
      },
    ],
    sampleParagraph:
      'My favorite snack is ice cream. It tastes sweet and cold. I eat it after school with my friends. I like it because it makes me happy on hot days.',
  },
];
