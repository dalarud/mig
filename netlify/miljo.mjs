// Inställningar som måste vara satta innan server.js läses in.
// Netlify-funktioner tar emot högst 6 MB per anrop, därför 4 MB per fil.
process.env.MAX_FILE_MB = process.env.MAX_FILE_MB || '4';
