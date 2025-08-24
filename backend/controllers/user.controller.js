import Profile from "../models/profile.model.js";
import User from "../models/user.model.js";
import crypto from "crypto";

import bcrypt from "bcrypt";
import PDFDocument from "pdfkit";
import fs from "fs";
// import { Connection } from "mongoose";
import ConnectionRequest from "../models/connections.model.js";
import Post from "../models/posts.model.js";
import Comment from "../models/comments.model.js";

const convertUserDataTOPDF = async(userData) => {
  const doc = new PDFDocument();
  const outputPath = crypto.randomBytes(32).toString("hex") + ".pdf";
  const stream = fs.createWriteStream("uploads/" + outputPath);
  doc.pipe(stream);
  doc.image(`uploads/${userData.userId.profilePicture}`, { align: "center", width: 100})

  doc.fontSize(14).text(`Name: ${userData.userId.name}`);
  doc.fontSize(14).text(`Username: ${userData.userId.username}`);
  doc.fontSize(14).text(`Email: ${userData.userId.email}`);
  doc.fontSize(14).text(`Bio: ${userData.bio}`);
  doc.fontSize(14).text(`Current Position: ${userData.currentPost}`);

  doc.fontSize(14).text("Past Work: ");
  userData.pastWork.forEach((work, index) => {
    doc.fontSize(14).text(`Company Name: ${work.company}`);
    doc.fontSize(14).text(`Position: ${work.position}`);
    doc.fontSize(14).text(`Years: ${work.years}`);
  });

  doc.end();

  return outputPath;
};

export const register = async (req, res) => {
  try {
    const { name, email, password, username } = req.body;

    if (!name || !email || !password || !username)
      return res.status(400).json({
        message: "All fields are required",
      });

    const user = await User.findOne({
      email,
    });

    if (user)
      return res.status(400).json({
        message: "User already exists",
      });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name,
       username,
      email,
       password: hashedPassword
     
     
    });
    await newUser.save();
    const profile = new Profile({
      userId: newUser._id,
    });
    await profile.save();
    return res.json({ message: "User Created" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: error.message,
    });
  }
};
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({
        message: "All fields are required",
      });

    const user = await User.findOne({
      email
    });

    if (!user)
      return res.status(404).json({
        message: "User does not exist",
      });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({
        message: "Invalid credentials",
      });
    const token = crypto.randomBytes(32).toString("hex");
    await User.updateOne({ _id: user._id }, { token });

    return res.json({ token:token });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: error.message,
    });
  }
};
export const uploadProfilePicture = async (req, res) => {
    const { token } = req.body;
    try {
        // Find the user document
        const user = await User.findOne({ token: token });
        if (!user)
            return res.status(404).json({
                message: "User not found",
            });

        // Check if a file was uploaded
        if (!req.file)
            return res.status(400).json({
                message: "No file uploaded",
            });

        // Get the path of the uploaded file
        const profilePicture = req.file.path;

        // Update the user's profile picture field
        user.profilePicture = profilePicture;

        // Save the updated user document to the database
        await user.save();

        return res.json({
            message: "Profile picture uploaded successfully",
            profilePicture: user.profilePicture, // Return the updated path
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: error.message,
        });
    }
};
export const updateUserProfile = async (req, res) => {
  try {
    const { token, ...newUserData } = req.body;
    const user = await User.findOne({ token: token });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    const { username, email } = newUserData;
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      if (existingUser || String(existingUser._id) !== String(user._id)) {
        return res.status(400).json({
          message: "Username or email already exists",
        });
      }
    }
    Object.assign(user, newUserData);
    await user.save();
    return res.json({ message: "User Updated" });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};
export const getUserAndProfile = async (req, res) => {
  try {
    const { token } = req.query;//changed
    const user = await User.findOne({ token: token });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    const userProfile = await Profile.findOne({ userId: user._id }).populate(
      "userId",
      "name username email profilePicture"
    );
    return res.json({profile:userProfile});
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};
export const updateUserProfileData = async (req, res) => {
  try {
    const { token, ...newProfileData } = req.body;
    const userProfile = await User.findOne({ userId: token });
    if (!userProfile) {
      return res.status(404).json({
        message: "User profile not found",
      });
    }
    const profile_to_update = await Profile.findOne({
      userId: userProfile._id,
    });
    Object.assign(profile_to_update, newProfileData);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};
export const updateProfileData = async (req, res) => {
  try {
    const { token, ...newProfileData } = req.body;
    const user = await User.findOne({ token: token });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    const profile = await Profile.findOne({ userId: user._id });
    if (!profile) {
      return res.status(404).json({
        message: "Profile not found",
      });
    }
    Object.assign(profile, newProfileData);
    await profile.save();
    return res.json({ message: "Profile updated successfully" });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};
export const getAllUserProfile = async (req, res) => {
  try {
    
    const profiles = await Profile.find().populate(
      "userId",
      "name username email profilePicture"
    );
    return res.json({profiles:profiles});
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};
export const downloadProfile = async (req, res) => {
  const user_id = req.query.id;
  const userProfile = await Profile.findOne({ userId: user_id }).populate(
    "userId",
    "name username email profilePicture"
  );
  let outputPath= await convertUserDataTOPDF(userProfile);
  return res.json({ message: outputPath });
};
 export const sendConnectionRequest = async (req, res) => {
  const { token, connectionId } = req.body;
  try {
    const user = await User.findOne({ token });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      })
    }

    const connectionUser = await User.findOne({ _id: connectionId });
    if (!connectionUser) {      
      return res.status(404).json({
        message: "Connection user not found",
      })
    }
      const existingRequest= await ConnectionRequest.findOne({ userId: user._id, connectionId: connectionUser._id });
      if (existingRequest) {
        return res.status(400).json({
          message: "Request already sent",
        })
      } 
      const request = new ConnectionRequest({
        userId: user._id,
        connectionId: connectionUser._id,
      });
      await request.save();
      return res.json({
        message: "Request sent successfully",
      });
     


    }catch(err){
      return res.status(500).json({
        message: err.message,
      })

    }
  } 
    
   export const getMyConnectionsRequests = async (req, res) => {
  const { token } = req.query;
  try {
    const user = await User.findOne({ token });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    const connection = await ConnectionRequest.find({ userId: user._id }).populate("connectionId", "name username email profilePicture");
    return res.json({  connections :connection});
   }
   catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}
export const whatAreMyConnections = async (req, res) => {
  const { token } = req.query;
  try {
    const user = await User.findOne({ token });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    const connections = await ConnectionRequest.find({ connectionId: user._id }).populate("userId", "name username email profilePicture");
    return res.json( connections );
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}
export const acceptConnectionRequest = async (req, res) => {
  const { token, requestId,action_type } = req.body;
  try {
    const user = await User.findOne({ token });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      })
    }
    const connection = await ConnectionRequest.findOne({ _id: requestId });
    if (!connection) {
      return res.status(404).json({
        message: "Connection  not found",
      });
    }
   if (action_type === "accept") {
      connection.status_accepted = true;

    }else{ 
      connection.status_accepted = false;
    }
    await connection.save();
    return res.json({
      message: " Request updated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

export const commentPost = async (req, res) => {
  const { token, post_id, commentBody } = req.body;

  try {
    const user = await
  User.findOne({ token: token }).select('_id');
    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }
    const post = await Post.findOne({ _id: post_id });
    if (!post) {
      return res.status(404).json({
        message: "Post not found"
      });
    }
    const newComment = new Comment({
      userId: user._id,
      postId: post._id,
      body: commentBody
    });
    await newComment.save();
    return res.status(200).json({
      message: "Comment added successfully"
    });
  }

  catch (error) {
    return res.status(500).json({
      message: error.message
    });
  } 

  }
export const getUserProfileAndUserBasedOnUsername  = async (req, res) => {
  const {username} = req.query;
 try {
  const user = await User.findOne({
    username
  });

  if (!user) {
    return res.status(404).json({
      message: "User not found"
    });
  }

  const userProfile = await Profile.findOne({
      userId: user._id
    })
    .populate('userId', 'name username email profilePicture');

  return res.json({
    "profile": userProfile
  });
} catch (err) {
  return res.status(500).json({
    message: err.message
  });
}
  
 }

