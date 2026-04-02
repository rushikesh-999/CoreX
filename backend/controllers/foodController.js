const Food = require("../models/Food");
const mongoose = require("mongoose");

/**
 * Add Food
 */
exports.addFood = async (req, res) => {
  try {
    const { name, calories, mealType } = req.body;

    const food = await Food.create({
     user: req.user,
     name,
      calories,
      mealType
    });

    res.status(201).json(food);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get Today's Food
 */
exports.getTodayFood = async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const foods = await Food.find({
      user: req.user,
      createdAt: { $gte: start, $lte: end }
    }).sort({ createdAt: -1 });

    res.json(foods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getWeeklyFood = async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0,0,0,0);
    start.setDate(start.getDate() - 6);

    const data = await Food.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user),
          createdAt: { $gte: start }
        }
      },
      {
        $group: {
          _id: { $dayOfWeek: "$createdAt" },
          intake: { $sum: "$calories" }
        }
      }
    ]);

    const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

    const formatted = days.map((day,i)=>{
      const found = data.find(d => d._id === i+1);
      return {
        day,
        intake: found ? found.intake : 0
      };
    });

    res.json(formatted);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



/**
 * Delete Food
 */
exports.deleteFood = async (req, res) => {
  try {
    await Food.findOneAndDelete({
      _id: req.params.id,
      user: req.user
    });

    res.json({ message: "Food deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
