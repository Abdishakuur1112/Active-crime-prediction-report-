const User = require('../models/user.model');

// @route   GET api/users/me
exports.getMe = async (req, res) => {
  try {
    // req.user.id comes from the authMiddleware
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @route   PUT api/users/me
exports.updateMe = async (req, res) => {
  const { name, phoneNumber } = req.body;

  // Build user object
  const profileFields = {};
  if (name) profileFields.name = name;
  if (phoneNumber) profileFields.phoneNumber = phoneNumber;

  try {
    let user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: profileFields },
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};