// Verify a Windows binary is 32-bit (PE32, i386) and targets a subsystem
// version Windows 7 can load (<= 6.1). Usage: node verify-win7-pe.js <file>...
const fs = require("fs");

let failed = false;
for (const file of process.argv.slice(2)) {
  const buf = fs.readFileSync(file);
  const peOffset = buf.readUInt32LE(0x3c);
  const signature = buf.toString("ascii", peOffset, peOffset + 4);
  const machine = buf.readUInt16LE(peOffset + 4);
  const optionalHeader = peOffset + 24;
  const magic = buf.readUInt16LE(optionalHeader);
  const osMajor = buf.readUInt16LE(optionalHeader + 40);
  const osMinor = buf.readUInt16LE(optionalHeader + 42);
  const subsystemMajor = buf.readUInt16LE(optionalHeader + 48);
  const subsystemMinor = buf.readUInt16LE(optionalHeader + 50);
  const subsystem = buf.readUInt16LE(optionalHeader + 68);

  const isPE32 = signature === "PE\0\0" && magic === 0x10b;
  const isI386 = machine === 0x014c;
  const win7Ok =
    subsystemMajor < 6 || (subsystemMajor === 6 && subsystemMinor <= 1);

  console.log(
    `${file}: PE32=${isPE32} machine=0x${machine.toString(16)} (i386=${isI386}) ` +
      `OS=${osMajor}.${osMinor} subsystem=${subsystem} v${subsystemMajor}.${subsystemMinor} win7=${win7Ok}`
  );
  if (!isPE32 || !isI386 || !win7Ok) failed = true;
}
if (failed) {
  console.error("PE verification FAILED");
  process.exit(1);
}
console.log("PE verification OK: 32-bit, Windows 7 compatible subsystem");
