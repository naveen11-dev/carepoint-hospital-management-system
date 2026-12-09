
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const readline = require('readline');

const User = require('../src/models/User');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function createAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        rl.question('Enter admin name: ', (name) => {
            rl.question('Enter admin email: ', async (email) => {
                rl.question('Enter admin password: ', async (password) => {
                    try {
                        const existingAdmin = await User.findOne({
                            role: 'admin'
                        });

                        if (existingAdmin) {
                            console.log('An admin account already exists.');
                            return;
                        }

                        const hashedPassword = await bcrypt.hash(password, 10);

                        await User.create({
                            name,
                            email: email.toLowerCase().trim(),
                            password: hashedPassword,
                            role: 'admin'
                        });

                        console.log('Admin account created successfully!');
                    } catch (error) {
                        console.error('Error:', error.message);
                    } finally {
                        rl.close();
                        await mongoose.disconnect();
                    }
                });
            });
        });
    } catch (error) {
        console.error('Database connection failed:', error.message);
        rl.close();
    }
}

createAdmin();
