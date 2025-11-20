const mongoose = require("mongoose")
const {isEmail} = require("validator")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const Schema = mongoose.Schema

const userSchema = new Schema({
    name:{
        type: String,
        required: [true, "Please provide a name"]
    },
    email:{
        type: String,
        required: [true, "Please provide email"],
        unique: true,
        validate: [isEmail, "Please provide a valid email"]
    },
    password: {
        type: String,
        required: [true, "Please provide a password"],
        minLength: [7, "THE MINIMUM PASSWORD LENGTH IS 7"]
    }
},{timestamps: true})


userSchema.pre("save", async function(next) {
    const salt = await bcrypt.genSalt()

    this.password = await bcrypt.hash(this.password,salt)

    next()
})

userSchema.methods.comparePassword = async function(userPassword) {
    const isCorrect = await bcrypt.compare(userPassword, this.password)

    return isCorrect
}

userSchema.methods.generateToken = function () {
    return jwt.sign(
        {
            userId: this._id,
            name: this.name
        },
        process.env.jwt_secret,
        {expiresIn: "1d"}
    );
};

module.exports = mongoose.model("User", userSchema)