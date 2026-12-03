import type { WritingTopic } from '../types.ts';

export const SPROUT_IMAGE_URL = '/src/assets/images/sprout_mascot_1795741923214.jpg';

/**
 * Writing topics. Every topic uses the same 4 brainstorm slots (food / taste / when / why),
 * filled in that order into the 4 "___" blanks of level1Frame.
 */
export const TOPICS: WritingTopic[] = [
  {
    id: 'favorite-food',
    emoji: '🍕',
    title: 'My Favorite Food',
    subtitle: 'Write 4–5 short sentences about a food you love.',
    cards: [
      {
        key: 'food',
        shortLabel: 'Food',
        question: 'What food?',
        questionKo: '무슨 음식인가요?',
        placeholder: 'pizza, bibimbap, kimchi...',
        quickWords: ['pizza', 'bibimbap', 'kimchi', 'tteokbokki', 'ramen', 'chicken'],
        imageUrl: '/src/assets/images/card_what_food_1795741922615.jpg',
        imageAlt: 'Illustrated bowl of bibimbap, pizza slice, and tteokbokki on a wooden table',
        emoji: '🍕',
      },
      {
        key: 'taste',
        shortLabel: 'Taste',
        question: 'How does it taste?',
        questionKo: '어떤 맛인가요?',
        placeholder: 'sweet, spicy, salty, yummy...',
        quickWords: ['sweet', 'spicy', 'salty', 'yummy', 'hot', 'fresh'],
        imageUrl: '/src/assets/images/card_taste_1795741924805.jpg',
        imageAlt: 'Illustrated flavors: sweet strawberry, spicy chili, salty pretzel, and melted cheese',
        emoji: '😋',
      },
      {
        key: 'when',
        shortLabel: 'When',
        question: 'When do you eat it?',
        questionKo: '언제 먹나요?',
        placeholder: 'for lunch, on weekends...',
        quickWords: ['for lunch', 'for dinner', 'on weekends', 'on Sundays', 'after school'],
        imageUrl: '/src/assets/images/card_when_1795741926005.jpg',
        imageAlt: 'Sunny weekend dining table with a wall clock and calendar by the window',
        emoji: '🕒',
      },
      {
        key: 'why',
        shortLabel: 'Why',
        question: 'Why do you like it?',
        questionKo: '왜 좋아하나요?',
        placeholder: 'it has cheese, it is healthy...',
        quickWords: ['it is healthy', 'it has lots of cheese', 'it is warm', 'I eat it with my family'],
        imageUrl: '/src/assets/images/card_why_1795741926043.jpg',
        imageAlt: 'Happy children enjoying a warm, delicious meal together',
        emoji: '💚',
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
    emoji: '🍦',
    title: 'My Favorite Snack',
    subtitle: 'Practice your next level! Write 4–5 sentences about a snack you enjoy.',
    cards: [
      {
        key: 'food',
        shortLabel: 'Snack',
        question: 'What snack?',
        questionKo: '무슨 간식인가요?',
        placeholder: 'ice cream, cookies, grapes...',
        quickWords: ['ice cream', 'cookies', 'strawberries', 'popcorn', 'pancakes', 'yogurt'],
        imageUrl: '/src/assets/images/card_snack_what.jpg',
        imageAlt: 'Ice cream, cookies, strawberries, and popcorn on a wooden table',
        emoji: '🍦',
      },
      {
        key: 'taste',
        shortLabel: 'Taste',
        question: 'How does it taste?',
        questionKo: '어떤 맛인가요?',
        placeholder: 'sweet, crispy, cold, yummy...',
        quickWords: ['sweet', 'crispy', 'cold', 'soft', 'yummy', 'salty'],
        imageUrl: '/src/assets/images/card_snack_taste.jpg',
        imageAlt: 'Crispy chips, cold strawberry milk, soft pancakes, and sweet candies',
        emoji: '😋',
      },
      {
        key: 'when',
        shortLabel: 'When',
        question: 'When do you eat it?',
        questionKo: '언제 먹나요?',
        placeholder: 'after school, in the afternoon...',
        quickWords: ['after school', 'in the afternoon', 'on weekends', 'with my friends'],
        imageUrl: '/src/assets/images/card_snack_when.jpg',
        imageAlt: 'Cookies and milk on a desk after school, with a backpack and a clock',
        emoji: '🕒',
      },
      {
        key: 'why',
        shortLabel: 'Why',
        question: 'Why do you like it?',
        questionKo: '왜 좋아하나요?',
        placeholder: 'it makes me happy, it is sweet...',
        quickWords: ['it makes me happy', 'it is sweet and cold', 'I share it with friends', 'it gives me energy'],
        imageUrl: '/src/assets/images/card_snack_why.jpg',
        imageAlt: 'Two children sharing popcorn and ice cream on a park bench',
        emoji: '💚',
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
  {
    id: 'favorite-season',
    emoji: '🌤️',
    title: 'My Favorite Season',
    subtitle: 'Write 4–5 short sentences about the season you like best.',
    cards: [
      {
        key: 'food',
        shortLabel: 'Season',
        question: 'What season?',
        questionKo: '어떤 계절인가요?',
        placeholder: 'spring, summer, fall, winter...',
        quickWords: ['spring', 'summer', 'fall', 'winter'],
        imageUrl: '/src/assets/images/card_season_what.jpg',
        imageAlt: 'Spring, summer, fall, and winter landscapes side by side',
        emoji: '🌸',
      },
      {
        key: 'taste',
        shortLabel: 'Weather',
        question: 'How is the weather?',
        questionKo: '날씨는 어때요?',
        placeholder: 'warm, hot and sunny, cold...',
        quickWords: ['warm', 'hot and sunny', 'cool', 'cold and snowy', 'windy'],
        imageUrl: '/src/assets/images/card_season_weather.jpg',
        imageAlt: 'Sun, clouds, rain, snow, and wind in the sky',
        emoji: '☀️',
      },
      {
        key: 'when',
        shortLabel: 'Activity',
        question: 'What do you do?',
        questionKo: '그 계절에 무엇을 하나요?',
        placeholder: 'go swimming, ride a bike...',
        quickWords: ['go swimming', 'ride a bike', 'go on a picnic', 'make a snowman', 'see the flowers'],
        imageUrl: '/src/assets/images/card_season_activity.jpg',
        imageAlt: 'Children riding a bike, swimming, and building a snowman',
        emoji: '🚲',
      },
      {
        key: 'why',
        shortLabel: 'Why',
        question: 'Why do you like it?',
        questionKo: '왜 좋아하나요?',
        placeholder: 'it is fun, I love snow...',
        quickWords: ['it is fun', 'I love snow', 'I can play outside', 'there is no school'],
        imageUrl: '/src/assets/images/card_season_why.jpg',
        imageAlt: 'Happy children flying a kite and playing in a park',
        emoji: '💚',
      },
    ],
    level1Frame:
      'My favorite season is ___. It is ___. I ___ in this season. I like it because ___.',
    level2WordBank: [
      {
        groupLabel: 'Weather words',
        words: ['warm', 'hot', 'sunny', 'cool', 'cold', 'snowy', 'windy'],
      },
      {
        groupLabel: 'Activity words',
        words: ['go swimming', 'ride a bike', 'go on a picnic', 'make a snowman', 'with my family'],
      },
      {
        groupLabel: 'Connectors',
        words: ['and', 'because'],
      },
    ],
    level3Checklist: [
      {
        id: 'food',
        label: 'Season name',
        keywords: ['season', 'spring', 'summer', 'fall', 'autumn', 'winter'],
      },
      {
        id: 'taste',
        label: 'Weather',
        keywords: ['weather', 'warm', 'hot', 'sunny', 'cool', 'cold', 'snow', 'snowy', 'windy', 'rain', 'rainy'],
      },
      {
        id: 'reason',
        label: 'Reason (because)',
        keywords: ['because', 'like it', 'love it', 'fun', 'happy', 'play'],
      },
    ],
    sampleParagraph:
      'My favorite season is winter. It is cold and snowy. I make a snowman with my brother. I also drink hot chocolate at home. I like winter because it is fun to play in the snow.',
  },
  {
    id: 'favorite-animal',
    emoji: '🐶',
    title: 'My Favorite Animal',
    subtitle: 'Write 4–5 short sentences about an animal you love.',
    cards: [
      {
        key: 'food',
        shortLabel: 'Animal',
        question: 'What animal?',
        questionKo: '어떤 동물인가요?',
        placeholder: 'dog, cat, panda, rabbit...',
        quickWords: ['dog', 'cat', 'panda', 'rabbit', 'dolphin', 'penguin'],
        imageUrl: '/src/assets/images/card_animal_what.jpg',
        imageAlt: 'A puppy, kitten, panda, rabbit, penguin, and dolphin together',
        emoji: '🐼',
      },
      {
        key: 'taste',
        shortLabel: 'Looks',
        question: 'What does it look like?',
        questionKo: '어떻게 생겼나요?',
        placeholder: 'small and cute, big, fluffy...',
        quickWords: ['small and cute', 'big', 'fluffy', 'black and white', 'smart'],
        imageUrl: '/src/assets/images/card_animal_looks.jpg',
        imageAlt: 'A small white rabbit next to a big black-and-white panda',
        emoji: '👀',
      },
      {
        key: 'when',
        shortLabel: 'Can',
        question: 'What can it do?',
        questionKo: '무엇을 할 수 있나요?',
        placeholder: 'run fast, swim well, jump high...',
        quickWords: ['run fast', 'swim well', 'jump high', 'climb trees', 'eat bamboo'],
        imageUrl: '/src/assets/images/card_animal_can.jpg',
        imageAlt: 'A cheetah running, a dolphin jumping, a frog jumping, and a monkey climbing',
        emoji: '🏃',
      },
      {
        key: 'why',
        shortLabel: 'Why',
        question: 'Why do you like it?',
        questionKo: '왜 좋아하나요?',
        placeholder: 'it is friendly, it is funny...',
        quickWords: ['it is friendly', 'it is funny', 'it makes me happy', 'I have one at home'],
        imageUrl: '/src/assets/images/card_animal_why.jpg',
        imageAlt: 'A happy child hugging a golden puppy',
        emoji: '💚',
      },
    ],
    level1Frame:
      'My favorite animal is ___. It is ___. It can ___. I like it because ___.',
    level2WordBank: [
      {
        groupLabel: 'Looks words',
        words: ['small', 'big', 'cute', 'fluffy', 'smart', 'black and white'],
      },
      {
        groupLabel: 'Can words',
        words: ['run fast', 'swim well', 'jump high', 'climb trees', 'sleep a lot'],
      },
      {
        groupLabel: 'Connectors',
        words: ['and', 'because'],
      },
    ],
    level3Checklist: [
      {
        id: 'food',
        label: 'Animal name',
        keywords: ['animal', 'dog', 'cat', 'panda', 'rabbit', 'dolphin', 'penguin', 'tiger', 'lion', 'bird', 'hamster', 'horse', 'bear'],
      },
      {
        id: 'taste',
        label: 'Looks or can',
        keywords: ['small', 'big', 'cute', 'fluffy', 'smart', 'can', 'run', 'swim', 'jump', 'climb', 'looks'],
      },
      {
        id: 'reason',
        label: 'Reason (because)',
        keywords: ['because', 'like it', 'love it', 'friendly', 'funny', 'happy'],
      },
    ],
    sampleParagraph:
      'My favorite animal is the panda. It is big and black and white. It can climb trees and eat bamboo all day. I like pandas because they look friendly and funny.',
  },
];
