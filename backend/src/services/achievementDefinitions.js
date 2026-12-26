module.exports = [
    {
        id: 'portrait-expert',
        iconPath: '/images/achievement-images/portrait-expert.jpg',
        name: 'Portrætekspert',
        category: 'Portrætter',
        points: 50,
        description: 'Gennemfør 3 forskellige udfordringer i kategorien Portrætter.',
        requirements: { type: 'category_collected', category: 'Portrætter', target: 3 }
    },
    {
        id: 'sculpture-hunter',
        iconPath: '/images/achievement-images/sculpture-hunter.jpg',
        name: 'Skulpturjæger',
        category: 'Skulpturer og statuer',
        points: 50,
        description: 'Gennemfør 3 forskellige udfordringer i kategorien Skulpturer og statuer.',
        requirements: { type: 'category_collected', category: 'Skulpturer og statuer', target: 3 }
    },
    {
        id: 'pathfinder',
        iconPath: '/images/achievement-images/pathfinder.jpg',
        name: 'Stifinder',
        category: 'Landskaber og steder',
        points: 50,
        description: 'Gennemfør 3 forskellige udfordringer i kategorien Landskaber og steder.',
        requirements: { type: 'category_collected', category: 'Landskaber og steder', target: 3 }
    },
    {
        id: 'animal-lover',
        iconPath: '/images/achievement-images/animal-lover.jpg',
        name: 'Dyreven',
        category: 'Dyr',
        points: 50,
        description: 'Gennemfør 3 forskellige udfordringer i kategorien Dyr.',
        requirements: { type: 'category_collected', category: 'Dyr', target: 3 }
    },
    {
        id: 'three-in-a-row',
        iconPath: '/images/achievement-images/bullseye-solid.png',
        name: 'Three in a Row',
        category: 'Samling',
        points: 100,
        description: 'Gennemfør 3 forskellige udfordringer i den samme kategori.',
        requirements: { type: 'any_category_collected', target: 3 }
    },
    {
        id: 'art-explorer',
        iconPath: '/images/achievement-images/compass-regular.png',
        name: 'Art Explorer',
        category: 'Samling',
        points: 500,
        description: 'Gennemfør alle kunstværksudfordringer.',
        requirements: { type: 'all_collected' }
    },
    {
        id: 'perfect-answer',
        iconPath: '/images/achievement-images/star-regular.png',
        name: 'Perfect Answer',
        category: 'Udfordringer',
        points: 75,
        description: 'Besvar en udfordring korrekt i første forsøg.',
        requirements: { type: 'first_try_any' }
    },
    {
        id: 'collector',
        iconPath: '/images/achievement-images/trophy-solid.png',
        name: 'Collector',
        category: 'Samling',
        points: 200,
        description: 'Saml alle kunstværker i din samling.',
        requirements: { type: 'all_collected' }
    }
];
