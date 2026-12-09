
const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
    {
        // Links this professional profile to a doctor login account.
        // Optional so existing doctor records remain valid.
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            unique: true,
            sparse: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        specialization: {
            type: String,
            required: true,
            trim: true
        },

        qualifications: {
            type: String,
            required: true,
            trim: true
        },

        experience: {
            type: Number,
            required: true,
            min: 0
        },

        availability: {
            type: [String],
            default: []
        },

        consultationFee: {
            type: Number,
            required: true,
            min: 0
        },

        isAvailable: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Doctor', doctorSchema);
