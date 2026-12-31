import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import {User} from "../models/user.model.js"
import {uploadOncoudinary} from "../utils/cloudinary.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import jwt from "jsonwebtoken"


const generateAccessAndRefreshToken = async (userID) => {
    try {
        const user = await User.findById(userID);

        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        user.refreshToken  = refreshToken //ye uper bala hai 
        await user.save({ validateBeforeSave: false });

        return {accessToken , refreshToken};

    } catch (error) {
        throw new ApiError(500, "Somthing went worng while generate Access and Refersh token")
    }
}

//get user details from fronted 
//validation - not empty
//check user already exist: username , email
//check for images , check for avatar
//upoad them to cloudinary, avatar
//create user object - create entry in db
//remove password and refresh token field from response 
//check for user creation
//return res

const registarUser = asyncHandler( async (req, res, next) => {
    const {fullname,username, email, password}= req.body;


    //Check user information, user is not Empty 
    if(
        [fullname, username,email, password].some((fields)=>
            fields?.trim() === ""
        )
    ){
        throw new ApiError(400,"All fields are required")
    }

    //Check are information is correct formate
    //Write a code here




    //Check user existed or not
    const existedUser = await User.findOne({
        $or: [{ username },{ email }]
    })

    if(existedUser){
        throw new ApiError(409,"User or email alredy exists")
    }

   
   
    //Check for image and avatar
    const avatarLocalPath = req.files?.avatar?.[0]?.path;
    const coverImageLocalPath = req.files?.coverImage?.[0]?.path;

    if(!avatarLocalPath){
        throw new ApiError(409,"Avatar file is requierd")
    }


    //Upload them to cloudinary
    const avatar = await uploadOncoudinary(avatarLocalPath);
    const coverImage = await uploadOncoudinary(coverImageLocalPath);


    //Ree Check avatar is preseant

    if(!avatar){
        throw new ApiError(409,"Avatar file is requierd")
    }

    //Create a object and Entry in dataBase
    const user = await User.create({
        username : username.toLowerCase(),
        email,
        avatar : avatar?.url || "",
        coverImage : coverImage?.url || "",
        fullname,
        password
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    if(!createdUser){
        throw new ApiError(500,"Somthing went worng whilr registaring the user")
    }

    //Return created user 

    return res.status(201).json(
        new ApiResponse(200,createdUser, "User registared successfuly")
    )

    
})

    //user Login logic---------------------------
const loginUser = asyncHandler(async(req, res) =>{
        const {username, password, email} = req.body

        if(!email && !username){
            throw new ApiError(400, "user or email is required")
        }

        if (!password?.trim()) {
            throw new ApiError(400, "Password is required");
        }

        const user = await User.findOne({
            $or: [{username},{email}]
        })

        if(!user){
            throw new ApiError(404, "User dos not exist")
        }

        const isPasswordValid = await user.isPasswordCorrect(password);

        if(!isPasswordValid){
            throw new ApiError(401, "Invalid password");
        }

        //generate Tokens using mathod and mathod created by me 
        const {accessToken, refreshToken } = await  generateAccessAndRefreshToken(user._id)

        const loggedInUser = await User.findById(user._id).select("-password -refreshToken");

        //security
        const options = {
            httpOnly : true,
            secure : true
        }

        console.log("User login Successfully !!", user.username);//optional 

        return res.status(200)
        .cookie("accessToken",accessToken, options)
        .cookie("refreshToken",refreshToken, options)
        .json(
            new ApiResponse(200,
                {
                    user : loggedInUser, accessToken , refreshToken
                },
                "user loggedIn Successfully!!"
            )
        )


    })


const logoutUser = asyncHandler(async(req , res) =>{

    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set : {
                accessToken : undefined
            }
        },
        {
            new : true
        }
    )

    const options = {
            httpOnly : true,
            secure : true
        }

    console.log("User logged out !!", req.user.username); //optional 
     
    return res
    .status(200)
    .clearCookie("accessToken", options)  
    .clearCookie("refreshToken", options)
    .json(
        new ApiResponse(200,{}, "User logged out!!")
    )

})

const refreshaccessToken = asyncHandler(async (req, res) =>{

    try {
        const incomingRefreshToken = req.cookie.refreshToken || req.body.refreshToken
    
        if(!refreshaccessToken){
            throw new ApiError(401, "unauthorize requset")
        }
    
        const dicodedToken = jwt.verify(incomingRefreshToken , process.envREFRESH_TOKEN_SECRET)
    
        const user = await User.findById(dicodedToken?._id)
    
        if(!user){
            throw ApiError(401, "Invelid refresh Token")
        }
    
        if(incomingRefreshToken !== refreshToken){
            throw ApiError(401, "Refresh Token is expired")
        }
    
        const options = {
            httpOnly : true,
            secure : true
        }
    
        const {accessToken, newRefreshToken} = await generateAccessAndRefreshToken(user._id)
    
    
        return res
        .status(200)
        .cookie("accessToken",accessToken)
        .cookie("refreshToken", newRefreshToken)
        .json(
            new ApiResponse(200,
                {accessToken, refreshToken : newRefreshToken},
                "AccessToken is refreshed"
            )
        )
    } catch (error) {
        throw new ApiError(401, error?.messsage || "Invelid refreshToken")
    }
})



export {
    registarUser,
    loginUser,
    logoutUser,
    refreshaccessToken
}