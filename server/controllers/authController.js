const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

exports.register = asyncHandler(async (req, res) => {
  const { fullName, email, password, phone } = req.body;

  // Validation
  if (!fullName || !email || !password || !phone) {
    throw new ApiError(400, "All fields are required");
  }

  // Check existing user
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, "User already exists");
  }

  // Create User
  const user = await User.create({
    fullName,
    email,
    password,
    phone,
  });

  // Remove password from response
  const createdUser = await User.findById(user._id).select("-password");

  return res.status(201).json(
    new ApiResponse(
      201,
      "User registered successfully",
      createdUser
    )
  );
});

