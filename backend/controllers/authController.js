const User = require("../models/User.js");
const Report = require("../models/Report.js");
const CleanupTask = require("../models/cleanupTask.js");
const {createSecretToken} = require("../utils/secretToken.js");
const bcrypt = require("bcrypt");
const otpTemplate = require("../templates/otpTemplate");
const sendEmail = require("../utils/sendEmail.js");
const cloudinary = require("../utils/cloudinary.js");
const {cleanupTempFiles} = require("../utils/cleanupFiles.js");
const {OAuth2Client} = require("google-auth-library");
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const passwordChangedTemplate = require("../templates/passwordChangedTemplate");
const dotenv = require("dotenv");
require("dotenv").config();
const sanitizeUser = (user) => {
    if (!user) return null;
    const obj = typeof user.toObject === "function" ? user.toObject() : {...user};
    delete obj.password;
    delete obj.confirmPassword;
    delete obj.otp;
    delete obj.otpExpiry;
    delete obj.accessCode;
    return obj;
};

const Signup = async (req, res) => {
    try {
        const {email, phone, password, name, city, area, confirmPassword, createdAt, role, accessCode} = req.body;
        if (!email || !password || !name) {
            return res.status(400).json({success: false, message: "Name, email, and password are required"});
        }
        if (confirmPassword !== undefined && password !== confirmPassword) {
            return res.status(400).json({success: false, message: "Passwords do not match"});
        }
        const existingUser = await User.findOne({email});
        if (existingUser) {
            return res.status(400).json({success: false, message: "User already exists"});
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
        if (role == "government") {
            if (!accessCode) {
                return res.status(400).json({
                    success: false,
                    message: "Government accessCode not found",
                });
            }
            if (accessCode !== process.env.GOVERNMENT_ACCESS_CODE) {
                return res.status(403).json({
                    success: false,
                    message: "Invalid government access code",
                });
            }
        }
        let profilePicture = null;
        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path);
            cleanupTempFiles(req);
            profilePicture = {
                url: result.secure_url,
                publicId: result.public_id,
            };
        }
        const user = await User.create({
            email,
            phone,
            password,
            name: name,
            otp,
            role,
            location: {
                city,
                area,
            },
            confirmPassword,
            otpExpiry,
            isVerified: false,
            createdAt,
            profilePicture: profilePicture,
        });

        const {subject, html} = otpTemplate({
            name: user.name,
            otp,
            expiresIn: "5 minutes",
        });

        await sendEmail(user.email, subject, html);

        const token = createSecretToken(user._id, user.role);

        return res.status(201).json({
            message: "User signed up successfully",
            success: true,
            user: sanitizeUser(user),
            token,
        });
    } catch (err) {
        console.error("Signup error:", err);
        return res.status(500).json({
            success: false,
            message: err.message || "Signup failed",
        });
    }
};
const Login = async (req, res) => {
    try {
        const {email, password} = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        const user = await User.findOne({email});

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found",
            });
        }
        if (!user.password) {
            return res.status(400).json({
                success: false,
                message: "Please sign in using Google or your original login method.",
            });
        }
        const auth = await bcrypt.compare(password, user.password);
        if (!auth) {
            return res.status(401).json({
                success: false,
                message: "Incorrect password",
            });
        }
        if (!user.isVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email before logging in.",
                needsVerification: true,
            });
        }
        const token = createSecretToken(user._id, user.role);

        return res.status(200).json({
            message: "User LoggedIn Successfully",
            success: true,
            user: sanitizeUser(user),
            token,
        });
    } catch (err) {
        console.error("Login error:", err);
        return res.status(500).json({
            success: false,
            message: "Login failed",
        });
    }
};

const verifyEmail = async (req, res) => {
    try {
        const {email, otp} = req.body;
        const user = await User.findOne({email});
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "user not found",
            });
        }

        if (user.otp !== otp) {
            return res.status(400).json({
                success: false,
                message: "Invalid Otp",
            });
        }
        if (Date.now() > user.otpExpiry) {
            return res.status(400).json({
                success: false,
                message: "OTP expired",
            });
        }
        user.isVerified = true;
        user.otp = null;
        user.otpExpiry = null;
        await user.save();
        return res.status(200).json({
            user: sanitizeUser(user),
            success: true,
            message: "Email verified Successfully",
        });
    } catch (error) {
        console.error("Verify email error:", error);
        return res.status(500).json({
            message: error.message,
            success: false,
        });
    }
};

const resetPassword = async (req, res) => {
    try {
        const {email} = req.body;

        const user = await User.findOne({email});

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

        user.otp = otp;
        user.otpExpiry = otpExpiry;

        await user.save();

        const {subject, html} = otpTemplate({
            name: user.name,
            otp,
            expiresIn: "5 minutes",
        });

        await sendEmail(user.email, subject, html);

        return res.status(200).json({
            success: true,
            message: "OTP sent successfully to registered email account.",
        });
    } catch (err) {
        console.log(err);
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }
};

const verifyOtp = async (req, res) => {
    try {
        const {email, otp} = req.body;
        const user = await User.findOne({email});
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }
        if (user.otp !== otp) {
            return res.status(400).json({
                success: false,
                message: "Invalid Otp",
            });
        }
        if (Date.now() > user.otpExpiry) {
            return res.status(400).json({
                success: false,
                message: "OTP expired",
            });
        }
        user.resetVerified = true;
        user.otp = null;
        user.otpExpiry = null;
        await user.save();
        return res.status(200).json({
            user: sanitizeUser(user),
            message: "Otp has been verified",
            success: true,
        });
    } catch (error) {
        console.error("Verify OTP error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
const changePassword = async (req, res) => {
    try {
        const {email, password} = req.body;
        const user = await User.findOne({email});
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }
        if (!user.resetVerified) {
            return res.status(403).json({
                success: false,
                message: "Not Verified",
            });
        }
        user.password = password;
        user.resetVerified = false;
        await user.save();

        const {subject, html} = passwordChangedTemplate({
            name: user.name,
            email: user.email,
            changedAt: new Date(),
            supportEmail: process.env.SUPPORT_EMAIL,
        });

        await sendEmail(user.email, subject, html);

        return res.status(200).json({
            success: true,
            message: "Your Password has been updated successfully.",
        });
    } catch (error) {
        console.error("Change password error:", error.message);
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

const Logout = async (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: false,
    });
    return res.status(200).json({
        success: true,
        message: "Logged Out Successfully",
    });
};
const getUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            return res.json({
                success: false,
                message: "User not existing",
            });
        }
        return res.status(201).json({
            success: true,
            user,
        });
    } catch (error) {
        console.log(error);
        return res.json({
            status: false,
            message: error.message,
        });
    }
};
const updateUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }
        const {name, email, city, phone} = req.body;
        user.name = name;
        user.email = email;
        user.phone = phone;
        user.location.city = city;
        await user.save();
        const updatedUser = await User.findById(req.user.id).select("-password -confirmPassword");
        return res.status(201).json({
            success: true,
            message: "User Updated Successfully",
            user: updatedUser,
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            status: false,
            message: err.message,
        });
    }
};
const deleteUser = async (req, res) => {
    try {
        const user = User.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({
                status: false,
                message: "User not found",
            });
        }
        await User.findByIdAndDelete(req.user.id);
        res.clearCookie("token", {
            httpOnly: true,
            sameSite: "lax",
        });
        return res.status(201).json({
            success: true,
            message: "User Deleted SuccessFully",
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const GoogleAuth = async (req, res) => {
    try {
        const {credential, role: requestedRole = "citizen", accessCode} = req.body;

        // 1. Validate Google credential
        if (!credential) {
            return res.status(400).json({
                success: false,
                message: "Google credential is required",
            });
        }

        // 2. Verify Google ID token on the backend
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();

        const {sub: googleId, email, email_verified, name, picture} = payload;

        if (!email || !email_verified) {
            return res.status(401).json({
                success: false,
                message: "A verified Google email is required",
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        // 3. Check whether this Google account already exists
        let user = await User.findOne({googleId});

        // EXISTING GOOGLE USER: Login using the role stored in MongoDB
        if (user) {
            const token = createSecretToken(user._id, user.role);

            const safeUser = await User.findById(user._id).select(
                "-password -confirmPassword -otp -otpExpiry -accessCode"
            );

            return res.status(200).json({
                success: true,
                message: "Google login successful",
                user: safeUser,
                token,
            });
        }

        // 4. Prevent automatic linking to an existing local account
        const existingUser = await User.findOne({
            email: normalizedEmail,
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists. Please use your existing login method.",
            });
        }

        // 5. Validate requested account type
        if (!["citizen", "government"].includes(requestedRole)) {
            return res.status(400).json({
                success: false,
                message: "Invalid account type",
            });
        }

        // 6. Government accounts require the existing access code
        let assignedRole = "citizen";

        if (requestedRole === "government") {
            const expectedCode = process.env.GOVERNMENT_ACCESS_CODE;

            if (!expectedCode || !accessCode) {
                return res.status(400).json({
                    success: false,
                    message: "Government access code is required",
                });
            }

            if (accessCode.trim() !== expectedCode.trim()) {
                return res.status(403).json({
                    success: false,
                    message: "Invalid government access code",
                });
            }

            assignedRole = "government";
        }

        // 7. Create new Google account
        user = await User.create({
            name,
            email: normalizedEmail,
            googleId,
            authProvider: "google",
            role: assignedRole,
            isVerified: true,
            profilePicture: {
                url: picture || "",
                publicId: "",
            },
        });

        // 8. Generate GreenVision AI JWT
        const token = createSecretToken(user._id, user.role);

        // 9. Return safe user details
        const safeUser = await User.findById(user._id).select("-password -confirmPassword -otp -otpExpiry -accessCode");

        return res.status(201).json({
            success: true,
            message: "Google signup successful",
            user: safeUser,
            token,
        });
    } catch (error) {
        console.error("Google authentication error:", error);

        return res.status(500).json({
            success: false,
            message: "Google authentication failed",
        });
    }
};

const sendMobileOtp = async (req, res) => {
    try {
        const {phone} = req.body;

        if (!phone) {
            return res.status(400).json({
                success: false,
                message: "Phone number is required",
            });
        }

        // Find an existing account with this phone number
        const user = await User.findOne({phone});

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "No account found with this phone number",
            });
        }

        // Only allow login with a previously verified phone number
        if (!user.isPhoneVerified) {
            return res.status(403).json({
                success: false,
                message: "Phone number is not verified",
            });
        }

        // Generate a 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Store OTP and expiry
        user.otp = otp;
        user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

        await user.save();

        // Development only: display OTP in the backend terminal
        if (process.env.NODE_ENV !== "production") {
            console.log(`Mobile OTP for ${phone}: ${otp}`);
        }

        return res.status(200).json({
            success: true,
            message: "OTP generated successfully",
        });
    } catch (error) {
        console.error("Send mobile OTP error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to generate OTP",
        });
    }
};
const verifyMobileOtp = async (req, res) => {
    try {
        const {phone, otp} = req.body;

        if (!phone || !otp) {
            return res.status(400).json({
                success: false,
                message: "Phone number and OTP are required",
            });
        }

        // Find the user using their phone number
        const user = await User.findOne({phone});

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Account not found",
            });
        }

        // Check whether the phone number is verified
        if (!user.isPhoneVerified) {
            return res.status(403).json({
                success: false,
                message: "Phone number is not verified",
            });
        }

        // Check OTP
        if (!user.otp || user.otp !== otp) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP",
            });
        }

        // Check OTP expiry
        if (!user.otpExpiry || user.otpExpiry < new Date()) {
            return res.status(400).json({
                success: false,
                message: "OTP has expired. Please request a new one.",
            });
        }

        // Clear OTP after successful verification
        user.otp = undefined;
        user.otpExpiry = undefined;
        await user.save();

        // Generate the existing authentication token
        const token = createSecretToken(user._id, user.role);

        // Return safe user information
        return res.status(200).json({
            success: true,
            message: "Mobile login successful",
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                profilePicture: user.profilePicture,
                onboardingCompleted: Boolean(user.onboardingCompleted),
            },
            token,
        });
    } catch (error) {
        console.error("Verify mobile OTP error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to verify OTP",
        });
    }
};
const updateProfilePicture = async (req, res) => {
    let uploadedImage = null;

    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image",
            });
        }

        // Upload new image to Cloudinary
        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: "greenvision/profile-pictures",
            resource_type: "image",
        });
        cleanupTempFiles(req);

        uploadedImage = result;

        // Store previous image public ID
        const oldPublicId = user.profilePicture?.publicId;

        // Update user's profile picture
        user.profilePicture = {
            url: result.secure_url,
            publicId: result.public_id,
        };

        await user.save();

        // Delete previous image only after database save succeeds
        if (oldPublicId) {
            try {
                await cloudinary.uploader.destroy(oldPublicId);
            } catch (deleteError) {
                console.error("Old profile image deletion failed:", deleteError.message);
            }
        }

        const updatedUser = await User.findById(req.user.id).select("-password -confirmPassword");

        return res.status(200).json({
            success: true,
            message: "Profile picture updated successfully",
            user: updatedUser,
        });
    } catch (error) {
        console.error("Update Profile Picture Error:", error);

        // Roll back newly uploaded image if database update fails
        if (uploadedImage?.public_id) {
            try {
                await cloudinary.uploader.destroy(uploadedImage.public_id);
            } catch (deleteError) {
                console.error("New image rollback failed:", deleteError.message);
            }
        }

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to update profile picture",
        });
    }
};
const completeOnboarding = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.user.id,
            {$set: {onboardingCompleted: true}},
            {new: true}
        ).select("-password -confirmPassword -otp -otpExpiry -accessCode");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Onboarding completed",
            user,
        });
    } catch (error) {
        console.error("Complete onboarding error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update onboarding status",
        });
    }
};

const getProfileStats = async (req, res) => {
    try {
        const userId = req.user.id;
        const role = req.user.role;

        if (role === "government") {
            const [totalReports, reviewedReports, totalTasksPublished] = await Promise.all([
                Report.countDocuments({}),
                Report.countDocuments({
                    status: {$ne: "Pending Review"},
                    $or: [
                        {reviewedBy: userId},
                        {approvedBy: userId},
                        {escalatedBy: userId},
                    ],
                }),
                CleanupTask.countDocuments({createdBy: userId}),
            ]);

            return res.status(200).json({
                success: true,
                data: {
                    totalReports,
                    reviewedReports,
                    totalTasksPublished,
                },
            });
        }

        const [totalReports, reviewedReports] = await Promise.all([
            Report.countDocuments({userId}),
            Report.countDocuments({
                userId,
                status: {$ne: "Pending Review"},
            }),
        ]);

        return res.status(200).json({
            success: true,
            data: {
                totalReports,
                reviewedReports,
                totalTasksPublished: 0,
            },
        });
    } catch (error) {
        console.error("Get profile stats error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch profile statistics",
        });
    }
};

module.exports = {
    Signup,
    Login,
    Logout,
    verifyEmail,
    changePassword,
    resetPassword,
    verifyOtp,
    getUser,
    updateUser,
    GoogleAuth,
    sendMobileOtp,
    verifyMobileOtp,
    updateProfilePicture,
    completeOnboarding,
    getProfileStats,
};
