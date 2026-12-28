import * as db from "./db";

// 1. Wrap your code in an async function
async function main() {
  try {
    // 2. Use 'await' to pause and wait for the actual data
    const items = await db.getAllItems();
    
    // 3. Now it will print the actual array of items!
    console.log(items); 
  } catch (error) {
    console.error("Error fetching items:", error);
  }
}

// 4. Run the function
main();