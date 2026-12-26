// Orkiva mock data — A new era of meaningful connections.
// Tagline: "Old Friends. New Connections."

export const initialProfile = {
  name: "Divyaa Ravi",
  avatar: "/default-avatar.svg",
  status: "online",
  statusQuote: "Grateful for good food, great people and big dreams ♥",
  karma: {
    trusty: 3, // 3 smiley faces or stars
    cool: 3,   // 3 ice cubes
    sexy: 3    // 3 hearts/flames
  },
  aboutMe: {
    bio: [
      "Life is better with good coffee, great food, amazing friends and a little bit of adventure.",
      "Love traveling, capturing little moments, exploring new places, fitness, and all things food.",
      "Grateful for this journey ♥"
    ],
    gender: "Female",
    birthday: "Dec 14",
    location: "Houston, TX",
    relationshipStatus: "Single",
    interestedIn: "Friends",
    lookingFor: "Friendship"
  },
  interests: [
    "Travel",
    "Food",
    "Fitness",
    "Photography",
    "Music",
    "Good conversations",
    "Family"
  ],
  photos: [
    {
      id: "p1",
      url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
      title: "Sunset Serenity",
      caption: "Golden hour hues over the warm waves."
    },
    {
      id: "p2",
      url: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=600&q=80",
      title: "Tropical Palms",
      caption: "Paradise found under swaying coconut trees."
    },
    {
      id: "p3",
      url: "https://images.unsplash.com/photo-1477959858617-67f30bc75b82?auto=format&fit=crop&w=600&q=80",
      title: "Downtown Houston",
      caption: "City lights and southern night skylines."
    },
    {
      id: "p4",
      url: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
      title: "Morning Pour-over",
      caption: "Can't start any adventure without artisanal roast."
    },
    {
      id: "p5",
      url: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=600&q=80",
      title: "Heritage & Temples",
      caption: "Marveling at centuries of intricate stone architecture."
    },
    {
      id: "p6",
      url: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80",
      title: "Besties Reunion",
      caption: "Unfiltered laughter and lifelong sisterhood."
    }
  ]
};

export const initialFriends = [
  {
    id: "f1",
    name: "Rohit",
    fullName: "Rohit Sharma",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
    mutualFriends: 18,
    status: "Exploring national parks 🏔️"
  },
  {
    id: "f2",
    name: "Priya",
    fullName: "Priya Nair",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
    mutualFriends: 32,
    status: "Baking sourdough & reading fiction 📚"
  },
  {
    id: "f3",
    name: "Sandeep",
    fullName: "Sandeep Reddy",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80",
    mutualFriends: 9,
    status: "Building startups & marathon training 🏃"
  },
  {
    id: "f4",
    name: "Neha",
    fullName: "Neha Kapoor",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
    mutualFriends: 41,
    status: "Sunsets, coffee and indie pop 🎶"
  },
  {
    id: "f5",
    name: "Vikram",
    fullName: "Vikram S",
    avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80",
    mutualFriends: 14,
    status: "Film photography & vintage records 📷"
  },
  {
    id: "f6",
    name: "Anita",
    fullName: "Anita Mehta",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
    mutualFriends: 27,
    status: "Living my best life in Austin ✨"
  }
];

export const initialUpdates = [
  {
    id: "u1",
    author: "Divyaa Ravi",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
    type: "photo",
    text: "changed her profile photo",
    timeAgo: "2 days ago",
    likes: 24,
    userLiked: false,
    comments: []
  },
  {
    id: "u2",
    author: "Divyaa Ravi",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
    type: "feeling",
    feelingEmoji: "😃",
    text: "is feeling blessed",
    timeAgo: "3 days ago",
    likes: 19,
    userLiked: true,
    comments: []
  },
  {
    id: "u3",
    author: "Divyaa Ravi",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
    type: "status",
    text: "just got back from an amazing trip! 🌴✈️",
    timeAgo: "5 days ago",
    likes: 42,
    userLiked: false,
    comments: [
      {
        id: "c1",
        author: "Anita Mehta",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80",
        text: "You look gorgeous! 😍 Miss you!",
        timeAgo: "5 days ago",
        likes: 4
      },
      {
        id: "c2",
        author: "Rohit Sharma",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80",
        text: "Finally back! Next trip together? 😊",
        timeAgo: "5 days ago",
        likes: 3
      }
    ]
  }
];

export const initialScraps = [
  {
    id: "s1",
    senderId: "f2",
    receiverId: "divyaa",
    author: "Priya Nair",
    username: "priya",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
    message: "Hey girl! Your pictures are always so inspiring! Keep shining! 💕",
    isPrivate: false,
    timeAgo: "7 days ago",
    replies: [
      {
        id: "s1_reply",
        senderId: "divyaa",
        receiverId: "f2",
        author: "Divyaa Ravi",
        username: "divyaa",
        avatar: "/default-avatar.svg",
        message: "Thank you Priya! Means a lot ❤️",
        isPrivate: false,
        timeAgo: "7 days ago"
      }
    ]
  }
];

export const initialReactions = [
  {
    id: "r1",
    author: "Neha Kapoor",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80",
    comment: "You are so stunning! 😍",
    type: "heart",
    icon: "❤️",
    timeAgo: "2 days ago"
  },
  {
    id: "r2",
    author: "Rohit Sharma",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80",
    comment: "Love this pic!",
    type: "like",
    icon: "👍",
    timeAgo: "2 days ago"
  },
  {
    id: "r3",
    author: "Priya Nair",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80",
    comment: "Always so beautiful! ♥",
    type: "heart",
    icon: "❤️",
    timeAgo: "3 days ago"
  },
  {
    id: "r4",
    author: "Sandeep Reddy",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&q=80",
    comment: "This is such a cool shot! 📸",
    type: "smile",
    icon: "😊",
    timeAgo: "3 days ago"
  },
  {
    id: "r5",
    author: "Anita Mehta",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80",
    comment: "Queen vibes! 👑",
    type: "heart",
    icon: "❤️",
    timeAgo: "4 days ago"
  },
  {
    id: "r6",
    author: "Vikram S",
    avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=100&q=80",
    comment: "You inspire! 🙌",
    type: "like",
    icon: "👍",
    timeAgo: "4 days ago"
  }
];

export const initialCommunities = [
  {
    id: "c1",
    name: "Food Lovers",
    members: "182,456",
    icon: "🍲",
    color: "#e67e22",
    description: "For passionates who live to explore exotic recipes, hole-in-the-wall eats, and gourmet dishes.",
    joined: true
  },
  {
    id: "c2",
    name: "Travel Addicts",
    members: "346,829",
    icon: "✈️",
    color: "#3498db",
    description: "Backpackers, luxury travelers, road-trippers and wanderlust dreamers discovering the globe.",
    joined: true
  },
  {
    id: "c3",
    name: "Fitness Freaks",
    members: "256,721",
    icon: "🏃",
    color: "#2ecc71",
    description: "Daily motivation, workout regimens, clean nutrition tips, and personal best celebrations.",
    joined: true
  },
  {
    id: "c4",
    name: "Photography",
    members: "421,003",
    icon: "📷",
    color: "#34495e",
    description: "A community for lens lovers. Share shutter speeds, composition critiques, and portraits.",
    joined: true
  },
  {
    id: "c5",
    name: "Bollywood & Beyond",
    members: "198,234",
    icon: "⭐",
    color: "#f1c40f",
    description: "Cinema discussions, retro classics, chartbuster soundtracks, and awards updates.",
    joined: true
  }
];

export const initialGroups = [
  {
    id: "g1",
    name: "Girls Just Wanna Have Fun",
    members: 124,
    icon: "💖",
    color: "#e84393",
    description: "Weekend brunches, shopping sprees, movie marathons and heartfelt bonding."
  },
  {
    id: "g2",
    name: "Travel Diaries",
    members: 86,
    icon: "🌍",
    color: "#00cec9",
    description: "Itinerary sharing, secret beach spots, travel hacks, and visa guides."
  },
  {
    id: "g3",
    name: "Foodies United",
    members: 203,
    icon: "🍽️",
    color: "#e17055",
    description: "Local food crawls, supper clubs, and chef table adventures."
  },
  {
    id: "g4",
    name: "The Fitness Tribe",
    members: 118,
    icon: "🏋️",
    color: "#6c5ce7",
    description: "Morning HIIT runs, yoga flows, and strength milestones."
  },
  {
    id: "g5",
    name: "Houston Indians",
    members: 92,
    icon: "🪷",
    color: "#fd79a8",
    description: "Cultural festivals, Garba nights, Diwali gatherings and diaspora networking."
  }
];
