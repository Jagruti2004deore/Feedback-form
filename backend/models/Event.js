const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    minlength: 5,
    maxlength: 200
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
    minlength: 20,
    maxlength: 1000
  },
  date: {
    type: Date,
    required: [true, 'Event date is required']
  },
  time: {
    type: String,
    required: [true, 'Event time is required'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)']
  },
  venue: {
    type: String,
    required: [true, 'Venue is required'],
    minlength: 5,
    maxlength: 200
  },
  organizer: {
    type: String,
    required: [true, 'Organizer is required'],
    minlength: 2,
    maxlength: 100
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required'],
    min: 1
  },
  registrationUrl: {
    type: String,
    validate: {
      validator: function (url) {
        return !url || /^https?:\/\/.+\..+/.test(url);
      },
      message: 'Please provide a valid URL'
    }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Event', eventSchema);
