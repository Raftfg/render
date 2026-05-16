const fs = require('fs');

let file = 'c:\\laragon\\www\\MedKey\\frontend\\src\\pages\\module-medicalServices\\treatment.vue';
let content = fs.readFileSync(file, 'utf8');

// Replace MeasurementComponent
content = content.replace(/<MeasurementComponent\s+:movment_id\s*="movment_id"\s+:services_id\s*=\s*"movment.services_id">\s*<\/MeasurementComponent>/g, 
`<MeasurementComponent
  v-if="movment && movment.patients_id"
  :movment_id="movment_id"
  :services_id="movment.services_id"
  :patients_id="movment.patients_id">
</MeasurementComponent>`);

// Replace PatientHistoy
content = content.replace(/<PatientHistoy\s+:movment_id\s*="movment_id"\s+:services_id\s*=\s*"movment.services_id">\s*<\/PatientHistoy>/g, 
`<PatientHistoy
  v-if="movment && movment.patients_id"
  :movment_id="movment_id"
  :services_id="movment.services_id"
  :patients_id="movment.patients_id">
</PatientHistoy>`);

// Replace AllergieComponent
content = content.replace(/<AllergieComponent\s+:movment_id\s*="movment_id"\s+:services_id\s*=\s*"movment.services_id"\s*>\s*<\/AllergieComponent>/g, 
`<AllergieComponent
  v-if="movment && movment.patients_id"
  :movment_id="movment_id"
  :services_id="movment.services_id"
  :patients_id="movment.patients_id">
</AllergieComponent>`);

// Replace LivestyleComponent
content = content.replace(/<LivestyleComponent\s+:movment_id\s*="movment_id"\s+:services_id\s*=\s*"movment.services_id"\s*>\s*<\/LivestyleComponent>/g, 
`<LivestyleComponent
  v-if="movment && movment.patients_id"
  :movment_id="movment_id"
  :services_id="movment.services_id"
  :patients_id="movment.patients_id">
</LivestyleComponent>`);

fs.writeFileSync(file, content, 'utf8');
console.log("Updated treatment.vue successfully");
