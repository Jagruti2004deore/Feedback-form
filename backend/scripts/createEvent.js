require('dotenv').config();
const mongoose = require('mongoose');
const Event = require('../models/Event');

const seedDummyEvent = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/event-feedback', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    const existing = await Event.findOne({ title: 'Tech Conference 2025' });
    if (existing) {
      console.log(' Dummy event already exists:', existing.title);
    } else {
      const event = new Event({
        title: 'Tech Conference 2025',
        description: 'Join us for the annual Tech Conference. Learn from top experts!',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
        time: '10:00',
        venue: 'Mumbai Convention Center',
        organizer: 'TechOrg',
        capacity: 200,
        registrationUrl: 'https://example.com/register',
        status: 'upcoming',
        isActive: true,
      });

      await event.save();
      console.log(' Dummy event created:', event.title);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error(' Error creating dummy event:', err.message);
    process.exit(1);
  }
};

seedDummyEvent();
