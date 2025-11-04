const JWT = require('jsonwebtoken');

const secret = "$uperman@123";

function createTokenForUser(user){
    const payload = {
        fullName: user.fullName,
        _id: user._id,
        email: user.email,
        profileImageURL :user.profileImageURL,
        role: user.role,
    };
    const token = JWT.sign(payload, secret);
    return token;
}

function validate(token){
    console.log(token);
    
    const payload = JWT.verify(token, secret);
    console.log(payload);
    
    return payload;
}

module.exports = {
    createTokenForUser,
    validate
}