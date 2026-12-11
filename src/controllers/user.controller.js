import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import {User} from "../models/user.model.js"
import {uploadOncoudinary} from "../utils/cloudinary.js"
import {ApiResponse} from "../utils/ApiResponse.js"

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

export {registarUser}