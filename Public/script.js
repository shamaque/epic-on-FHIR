function getUrlParam(name) {
    const url = new URL(window.location.href)
    return url.searchParams.get(name)
}

const iss = getUrlParam("iss")
const launch = getUrlParam("launch")
console.log(iss, launch)
// Detect SMART launch
if (iss) {

FHIR.oauth2.authorize({
    clientId: "916f97a4-2b8d-4c75-be3c-883a57b257e4",
    scope: "launch openid fhirUser patient/*.read",
    redirectUri: window.location.origin,
    iss: iss
})

} else {

FHIR.oauth2.ready().then(function(client){

    const patientId = client.patient.id
    const userRef = client.getFhirUser()
     console.log("FHIR User:", userRef)
     console.log("Patinet ID:", patientId)
    try{

    fetch(`/api/external-api?patientId=${patientId}`)
    .then(res => res.json())
    .then(data => {
    document.getElementById("pdfViewer").src =
        "data:application/pdf;base64," + data.pdfBase64
    })

    }catch(e){

        console.log("Error Getting PDF")
    }


    /* -------------------------
       PATIENT DEMOGRAPHICS
    --------------------------*/

    client.patient.read().then(function(patient){

        const name = patient.name[0]
        const fullName = name.given.join(" ") + " " + name.family

        const gender = patient.gender || "Unknown"
        const dob = patient.birthDate || "Unknown"
        const adress = patient.address[0].text || "Address Not Found"
        const MaritalStatus = patient.maritalStatus.text || "Undefined"
        const contactNo = patient.telecom[0].value || 'NA'


        document.getElementById("patient").innerHTML = `
            <b>Name:</b> ${fullName} <br>
            <b>Gender:</b> ${gender} <br>
            <b>DOB:</b> ${dob} <br>
            <b>Address:</b>${adress} <br>
            <b>Marital Status :</b> ${MaritalStatus} <br>
            <b>Contact Detail :</b> ${contactNo}
        `
    })


    //Provider 

    client.request(userRef).then(provider => {
    console.log("Provider Data:", provider)

    const name = provider.name?.[0]
    const fullName = name?.given?.join(" ") + " " + name?.family

    console.log("Logged in Provider:", fullName)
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
                med.medicationReference.display || "Unknown Medication"

            meds.appendChild(li)

        })

    })


    /* -------------------------
       ALLERGIES
    --------------------------*/

    client.request("List?code=allergies&patient=" + patientId)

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
                allergy.code.text || "No Allergies Found"

            allergyList.appendChild(li)

        })

    })


}).catch(function(){

    document.body.innerHTML =
    "<h3>Waiting for SMART launch from Epic...</h3>"

})

}