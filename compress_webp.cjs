const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Disable Sharp cache to prevent file locking on Windows
sharp.cache(false);

const dir = 'c:\\Users\\VRND\\OneDrive\\Pictures\\eurica\\src\\assets\\optimized';

async function compressDir() {
  const files = fs.readdirSync(dir);
  let totalSaved = 0;
  
  for (const file of files) {
    if (file.match(/\.(webp|png)$/i) && !file.startsWith('temp_')) {
      const filePath = path.join(dir, file);
      const tempPath = path.join(dir, 'temp_' + file);
      const stat = fs.statSync(filePath);
      
      // Let's target files over 200KB
      if (stat.size > 1024 * 200) { 
        console.log(`Compressing ${file} (Original: ${(stat.size/1024).toFixed(1)} KB)...`);
        
        try {
          await sharp(filePath)
            // Limit the dimensions (1500px is excellent for web)
            .resize({ width: 1500, withoutEnlargement: true })
            .webp({ quality: 65, effort: 6 }) 
            .toFile(tempPath);
            
          const newStat = fs.statSync(tempPath);
          console.log(`   --> Reduced to ${(newStat.size/1024).toFixed(1)} KB`);
          
          if (newStat.size < stat.size) {
            // Because of Windows locking, we try a safer approach:
            fs.unlinkSync(filePath); // delete original first
            fs.renameSync(tempPath, filePath); // replace with temp
            totalSaved += (stat.size - newStat.size);
          } else {
            console.log(`   --> Strangely new file is larger, skipping.`);
            fs.unlinkSync(tempPath);
          }
        } catch (e) {
          console.error(`Error compressing ${file}: ${e.message}`);
          if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
        }
      }
    }
  }
  console.log(`\nFinished WEBP Compression! Saved a total of ${(totalSaved/1024/1024).toFixed(2)} MB of bundle size/storage.`);
}

compressDir().catch(console.error);
