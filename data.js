/* All records are fictional examples for an offline presentation. */
window.GRAMSEVA_DATA = {
  officers: [
    {id:"officer-ews",service:"EWS Certificate Desk",name:"Priya Mukherjee",designation:"Certificate Desk Officer",location:"Administrative Building 2, first floor, Room 105",floor:"First floor",room:"Room 105",start:"11:00",end:"15:00",status:"available",updated:"11:10 am",aliases:["ews","ইডব্লিউএস","ews certificate","certificate"]},
    {id:"officer-social",service:"Social Welfare",name:"Arindam Roy",designation:"District Social Welfare Officer",location:"Building 6, sixth floor, Room 604",floor:"Sixth floor",room:"Room 604",start:"14:00",end:"16:00",status:"meeting",updated:"11:15 am",reason:"The meeting is running late.",aliases:["pension","সমাজকল্যাণ"]},
    {id:"officer-bdo",service:"Block Development Officer (BDO)",name:"Moumita Sen",designation:"Block Development Officer",location:"Block Office, ground floor, Room 12",floor:"Ground floor",room:"Room 12",start:"11:00",end:"15:00",status:"available",updated:"10:55 am",aliases:["bdo","বিডিও"]},
    {id:"officer-sdo",service:"Sub-Divisional Officer (SDO)",name:"Anirban Dutta",designation:"Sub-Divisional Officer",location:"Subdivision Building, first floor, Room 108",floor:"First floor",room:"Room 108",start:"",end:"",status:"unavailable",updated:"9:00 am",aliases:["sdo","এসডিও"]},
    {id:"officer-education",service:"Education",name:"Priya Das",designation:"Education Officer",location:"Building 3, second floor, Room 204",floor:"Second floor",room:"Room 204",start:"10:30",end:"14:00",status:"available",updated:"10:45 am",aliases:["school"]},
    {id:"officer-food",service:"Food & Supplies",name:"Suman Ghosh",designation:"Food & Supplies Officer",location:"Building 4, ground floor, Room 18",floor:"Ground floor",room:"Room 18",start:"11:00",end:"14:00",status:"available",updated:"10:40 am",aliases:["ration","ration card"]},
    {id:"officer-land",service:"Land Records",name:"Sourav Pal",designation:"Land Records Officer",location:"Building 5, first floor, Room 102",floor:"First floor",room:"Room 102",start:"13:00",end:"15:00",status:"meeting",updated:"10:30 am",aliases:["land","land records"]},
    {id:"officer-income",service:"Income Certificate Desk",name:"Aparna Saha",designation:"Income Certificate Officer",location:"Block Office, ground floor, Room 14",floor:"Ground floor",room:"Room 14",start:"11:00",end:"15:00",status:"available",updated:"10:50 am",aliases:["income certificate"]},
    {id:"officer-water",service:"Public Health Engineering",name:"Imran Ali",designation:"Water Services Officer",location:"Water Office, ground floor, Room 4",floor:"Ground floor",room:"Room 4",start:"10:00",end:"13:00",status:"available",updated:"10:20 am",aliases:["water","hand pump"]},
    {id:"officer-roads",service:"Rural Roads",name:"Sushmita Ghosh",designation:"Rural Roads Engineer",location:"Engineering Wing, second floor, Room 208",floor:"Second floor",room:"Room 208",start:"14:00",end:"16:00",status:"available",updated:"10:35 am",aliases:["road","pothole"]}
  ],
  reports: [
    {id:"GS-101",category:"Drainage",title:"Blocked drain after heavy rain",landmark:"South Lane",status:"new",team:"Drainage team",followers:4,mine:false,image:"drain",events:[["8:45 am","Report received"],["9:05 am","Queued for inspection"]]},
    {id:"GS-102",category:"Streetlight",title:"Faulty streetlight near market",landmark:"Laugram market",status:"in-progress",team:"Electrical team",followers:1,mine:true,image:"light",events:[["Yesterday, 4:20 pm","Report acknowledged"],["Today, 9:00 am","Electrical team assigned"]],latest:"The electrical team will inspect the light today."},
    {id:"GS-103",category:"Road",title:"Potholes outside the school",landmark:"Laugram school gate",status:"new",team:"Roads team",followers:2,mine:false,image:"road",events:[["Yesterday, 10:15 am","Potholes reported"],["Today, 9:20 am","Added to the repair queue"]]},
    {id:"GS-104",category:"Water",title:"Broken hand pump",landmark:"Near Laugram school",status:"in-progress",team:"Water team",followers:2,mine:false,image:"pump",events:[["9:10 am","Gram Panchayat acknowledged the report"],["9:35 am","Water team: We’ll visit the pump by noon."]],latest:"We’ll visit the pump by noon."}
  ],
  guides: [
    {id:"guide-ews",title:"EWS certificate preparation",category:"Certificates",description:"First check whether you need a State or Central certificate. This is a preparation checklist for the example on this screen.",items:["Income proof (example)","West Bengal residence proof (example)","Annexure B self-declaration (example)","JPG photo up to 100 KB (example)","Check remaining requirements in section 18 of the form"],link:"https://castcertificatewb.gov.in/how_to_apply_ews"},
    {id:"guide-income",title:"Income certificate preparation",category:"Certificates",description:"A preparation guide only. This demo does not collect documents or approve applications.",items:["Confirm the purpose of the certificate","Prepare identity details","Prepare address details","Gather income proof","Check the current official requirements"],link:""},
    {id:"guide-nmms",title:"NMMS scholarship exam (historical example)",category:"Scholarships",description:"Mita, your daughter in Class 8 may qualify for the NMMS scholarship exam. Check school type, marks and family income.",items:["Check school type","Check marks requirement","Ask about the parent’s income certificate","Complete registration with the school","School verification and uploads","Review the submitted details"],link:"https://banglarshiksha.wb.gov.in/scholarships/nmmse_instructions.php",closed:true}
  ],
  notices: [
    {id:"notice-hours",title:"Social Welfare Officer’s visiting hours changed",body:"The meeting is running late. Please visit at 2 pm instead of noon.",ref:"officer-social",read:false},
    {id:"notice-python",title:"Free weekend Python course",body:"A sample beginner course is available at Laugram school. Ask the class teacher for details.",ref:"student",read:false},
    {id:"notice-drain",title:"South Lane drain inspection",body:"A blocked drain report is in the local repair queue.",ref:"GS-101",read:true},
    {id:"notice-scholarship",title:"Historical scholarship example",body:"Applications closed · 16 September 2026. Eligibility is decided by the authority.",ref:"guide-nmms",read:true}
  ],
  books: [
    {id:"math-a","title":"Class 10 Mathematics","subject":"Mathematics","class":10,stock:2},
    {id:"python","title":"Python for Beginners","subject":"Coding","class":10,stock:1},
    {id:"science-8","title":"Class 8 Science","subject":"Science","class":8,stock:3}
  ],
  teams:["Water team","Roads team","Electrical team","Drainage team","Public Health Engineering"]
};
