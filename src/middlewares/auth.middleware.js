

import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {User} from "../models/user.model.js"
import jwt from "jsonwebtoken";

export const verifyJWT = asyncHandler(async(req, _, next ) =>{

    try {
        const Token = await req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ","");
    
        if(!Token){
            throw new ApiError(401, "Unauthorized request")
        }
    
        const dicodedToken = jwt.verify(Token, process.env.ACCESS_TOKEN_SECRET);
    
        const user = await User.findById(dicodedToken?._id).select("-password -refreshToken")
    
        if(!user){
            throw new ApiError(401, "Invelid accessToken")
        }
    
        req.user = user;
        next();
    } catch (error) {
        throw new ApiError(401, "Invelid accessToken")
    }

})