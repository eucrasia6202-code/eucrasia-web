const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const dir = path.join(__dirname, 'src', 'assets', 'optimized');

async function compressDir() {
  if (!fs.existsSync(dir)) {
    console.log(`Skipping image compression: ${dir} not found.`);
    return;
  }
  const files = fs.readdirSync(dir);
  let totalSaved = 0;
  
  for (const file of files) {
    if (file.match(/\.(jpg|jpeg|png|JPG)$/i)) {
      const filePath = path.join(dir, file);
      const tempPath = path.join(dir, 'temp_' + file);
      const stat = fs.statSync(filePath);
      
      // If the file is larger than 200KB, we compress it.
      if (stat.size > 1024 * 200) { 
        console.log(`Compressing ${file} (Original: ${(stat.size/1024).toFixed(1)} KB)...`);
        
        try {
          // Sharp relies on libvips (the industry standard C++ library for rapid image shrinking)
          await sharp(filePath)
            // Limit the dimensions gracefully (1200px wide is plenty for product cards)
            .resize({ width: 1200, withoutEnlargement: true })
            // Convert everything robustly through sharp's WebP engine simulating what we did in the browser
            .webp({ quality: 75, effort: 6 }) 
            .toFile(tempPath);
            
          const newStat = fs.statSync(tempPath);
          console.log(`   --> Reduced to ${(newStat.size/1024).toFixed(1)} KB`);
          
          if (newStat.size < stat.size) {
            fs.renameSync(tempPath, filePath);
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
  console.log(`\nFinished! Saved a total of ${(totalSaved/1024/1024).toFixed(2)} MB of bundle size/storage.`);
}

compressDir().catch(console.error);
