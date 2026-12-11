// const asyncHandler = () =>{}

    
    // const asyncHandler = (fn) =>  (req,res,next) => {
        
    //     Promise.resolve(fn(req,res,next))
    //     .catch((error)=>{
    //         res.status(error.statusCode || 500).json({
    //             success : false,
    //             message : error.message || "Internal Server Error",
    //         })
    //         next(error);
    //     })
    // }
    
    // export {asyncHandler}


    const asyncHandler = (fn) => (req, res, next) => {

    Promise.resolve(fn(req, res, next))
        .catch((error) => {
            next(error);
        });

};

export { asyncHandler };