import mongoose from 'mongoose'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '../.env') })

await mongoose.connect(process.env.MONGO_URI)
const db = mongoose.connection.db
const userCount = await db.collection('users').countDocuments()
const productCount = await db.collection('products').countDocuments()
const sellers = await db.collection('users').find({ role: 'seller' }).toArray()
const users = await db.collection('users').find({ role: 'user' }).toArray()
const products = await db.collection('products').find({}).project({ title: 1, category: 1 }).toArray()

console.log('\n=== DATABASE STATS ===')
console.log('Total users:', userCount)
console.log('Total products:', productCount)
console.log('\nSellers:', sellers.map(s => s.email).join('\n         '))
console.log('\nUsers:', users.map(u => u.email).join('\n       '))
console.log('\nProducts:')
products.forEach(p => console.log(`  [${p.category}] ${p.title}`))
await mongoose.disconnect()
console.log('\n=== Done ===')
