class ApiError extends Error {
    constructor(
        statusCode,
        message = "Something wont wrong",
        errors = [],
        stack = ""  
     ){
        super(message)
        this.statusCode = statusCode
        this.data = null
        this.message = message
        this.success = "false"
        this.errors = errors

        // it is optional
        if(stack){
            this.stack = stack;
        }else{
            Error.captureStackTrace(this, this.constructor)
        }
     }
}

export {ApiError}