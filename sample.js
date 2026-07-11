import bcrypt from 'bcryptjs';

const password = 'admin123';
const superadmin = "superadmin";

const hashedpassword = bcrypt.hashSync(password, 10);
const hashedsuperadmin = bcrypt.hashSync(superadmin, 10);

console.log('Hashed Password:', hashedpassword);
console.log('Hashed Superadmin:', hashedsuperadmin);
console.log('Random UUID:', crypto.randomUUID());
console.log('Random UUID:', crypto.randomUUID());