function getUrlParam(name) {
    const url = new URL(window.location.href)
    return url.searchParams.get(name)
}

const iss = getUrlParam("iss")
const launch = getUrlParam("launch")

// Detect SMART launch
if (iss) {

    FHIR.oauth2.authorize({
        clientId: "916f97a4-2b8d-4c75-be3c-883a57b257e4",
        scope: "launch openid fhirUser patient/*.read",
        redirectUri: "http://localhost:3000",
        iss: iss
    })

} else {

FHIR.oauth2.ready().then(function(client){

    const patientId = client.patient.id

    /* -------------------------
       PATIENT DEMOGRAPHICS
    --------------------------*/

    client.patient.read().then(function(patient){

        const name = patient.name[0]
        const fullName = name.given.join(" ") + " " + name.family

        const gender = patient.gender || "Unknown"
        const dob = patient.birthDate || "Unknown"

        document.getElementById("patient").innerHTML = `
            <b>Name:</b> ${fullName} <br>
            <b>Gender:</b> ${gender} <br>
            <b>DOB:</b> ${dob}
        `
    })

    /* -------------------------
       MEDICATIONS
    --------------------------*/

    client.request("MedicationRequest?patient=" + patientId)

    .then(function(bundle){

        const meds = document.getElementById("meds")

        if(!bundle.entry){
            meds.innerHTML = "<li>No medications found</li>"
            return
        }

        bundle.entry.forEach(function(entry){

            const med = entry.resource

            const li = document.createElement("li")

            li.innerText =
                med.medicationCodeableConcept?.text || "Unknown Medication"

            meds.appendChild(li)

        })

    })


    /* -------------------------
       ALLERGIES
    --------------------------*/

    client.request("AllergyIntolerance?patient=" + patientId)

    .then(function(bundle){

        const allergyList = document.getElementById("allergies")

        if(!bundle.entry){
            allergyList.innerHTML = "<li>No allergies found</li>"
            return
        }

        bundle.entry.forEach(function(entry){

            const allergy = entry.resource

            const li = document.createElement("li")

            li.innerText =
                allergy.code?.text || "Unknown Allergy"

            allergyList.appendChild(li)

        })

    })


}).catch(function(){

    document.body.innerHTML =
    "<h3>Waiting for SMART launch from Epic...</h3>"

})

}