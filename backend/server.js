require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected');
    } catch (err) {
        console.error('MongoDB connection error:', err);
    }
}

// Call the function
connectDB();

app.get('/', (req, res) => {
  res.send('Job Portal Backend Running');
});

//auth routes for signup and login
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const testRoutes = require('./routes/test');
app.use('/api/test', testRoutes);

const jobRoutes = require('./routes/job');
app.use('/api/jobs', jobRoutes);

const applicationRoutes = require('./routes/application');
app.use('/api/applications', applicationRoutes);

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
console.log('Mongo URI:', process.env.MONGO_URI);




