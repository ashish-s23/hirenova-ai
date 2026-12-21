// Fictional opportunities for portfolio demonstrations. No real employer is represented.
const companies = [
    {name:"Nova Demo Studio",industry:"Software Development",location:"Noida"},
    {name:"Pixel Demo Works",industry:"Product Design",location:"Bengaluru"},
    {name:"Signal Demo Analytics",industry:"Data Analytics",location:"Gurugram"},
    {name:"Orbit Demo Cloud",industry:"Cloud Engineering",location:"Hyderabad"},
    {name:"Vector Demo Labs",industry:"Engineering and AI",location:"Pune"}
];

const jobs = [
    { title:"MERN Stack Developer", company:0, location:"Noida", type:"Full-time", salary:480000, experience:0, position:3, skills:["React","Node.js","Express.js","MongoDB","Git"], description:"Build responsive web interfaces, REST APIs and MongoDB-backed features. Collaborate on code reviews and testing." },
    { title:"React Frontend Developer", company:1, location:"Bengaluru", type:"Full-time", salary:550000, experience:1, position:2, skills:["React","JavaScript","Tailwind CSS","HTML","CSS"], description:"Develop accessible UI components and improve the performance of React applications." },
    { title:"Node.js Backend Developer", company:0, location:"Noida", type:"Full-time", salary:550000, experience:1, position:2, skills:["Node.js","Express.js","MongoDB","REST API","JWT"], description:"Design maintainable APIs, validate requests, implement authentication and write integration tests." },
    { title:"Junior Java Developer", company:4, location:"Pune", type:"Full-time", salary:500000, experience:0, position:3, skills:["Java","Spring Boot","SQL","Git"], description:"Build backend services and maintain reliable business logic with unit tests." },
    { title:"Python Developer", company:4, location:"Hyderabad", type:"Full-time", salary:520000, experience:1, position:2, skills:["Python","Django","SQL","REST API"], description:"Develop Python APIs and automate routine workflows with clear documentation." },
    { title:"Data Analyst", company:2, location:"Gurugram", type:"Full-time", salary:450000, experience:0, position:4, skills:["Excel","SQL","Power BI","Python","Statistics"], description:"Clean datasets, create reports and explain trends through dashboards." },
    { title:"Business Intelligence Analyst", company:2, location:"Bengaluru", type:"Full-time", salary:580000, experience:1, position:2, skills:["Power BI","SQL","Excel","Data Analysis"], description:"Create reporting models and translate business requirements into visual insights." },
    { title:"Machine Learning Intern", company:4, location:"Pune", type:"Internship", salary:180000, experience:0, position:3, skills:["Python","Machine Learning","Pandas","NumPy"], description:"Experiment with public datasets, baseline models and reproducible evaluation notebooks." },
    { title:"AI Application Developer", company:4, location:"Remote", type:"Full-time", salary:650000, experience:1, position:2, skills:["Python","Generative AI","REST API","React","Git"], description:"Prototype AI-assisted workflows with careful evaluation and transparent limitations." },
    { title:"QA Automation Engineer", company:0, location:"Noida", type:"Full-time", salary:420000, experience:0, position:3, skills:["Jest","Selenium","Postman","JavaScript"], description:"Write automated test cases and document defects with reproducible steps." },
    { title:"Cloud Support Associate", company:3, location:"Hyderabad", type:"Full-time", salary:460000, experience:0, position:4, skills:["Linux","AWS","Computer Networks","Docker"], description:"Investigate service health issues and maintain clear cloud environment documentation." },
    { title:"DevOps Engineer Intern", company:3, location:"Bengaluru", type:"Internship", salary:216000, experience:0, position:3, skills:["Linux","Git","Docker","CI/CD"], description:"Support build pipelines, containerized development environments and monitoring exercises." },
    { title:"UI/UX Designer Intern", company:1, location:"Remote", type:"Internship", salary:144000, experience:0, position:2, skills:["Figma","Prototyping","HTML","CSS"], description:"Create wireframes, accessible layouts and interactive product prototypes." },
    { title:"Full Stack Development Intern", company:0, location:"Noida", type:"Internship", salary:180000, experience:0, position:5, skills:["JavaScript","React","Node.js","MongoDB"], description:"Work on guided web development exercises, feature implementation and documentation." },
    { title:"Mobile App Developer", company:1, location:"Bengaluru", type:"Full-time", salary:600000, experience:1, position:2, skills:["React Native","JavaScript","REST API","Git"], description:"Create mobile application screens and integrate reliable backend services." },
    { title:"Database Developer", company:2, location:"Gurugram", type:"Full-time", salary:500000, experience:1, position:2, skills:["SQL","PostgreSQL","MongoDB","DBMS"], description:"Design data schemas, optimize queries and prepare data-quality checks." },
    { title:"Software Engineer Trainee", company:4, location:"Pune", type:"Full-time", salary:450000, experience:0, position:6, skills:["C++","DSA","OOP","Git"], description:"Solve engineering exercises, implement small features and practice code review." },
    { title:"Web Development Associate", company:1, location:"Remote", type:"Part-time", salary:240000, experience:0, position:2, skills:["HTML","CSS","JavaScript","React"], description:"Maintain accessible web pages and create responsive reusable UI components." },
    { title:"Technical Documentation Associate", company:3, location:"Remote", type:"Contract", salary:360000, experience:0, position:2, skills:["Git","REST API","Markdown","Technical Writing"], description:"Create API guides, onboarding material and reproducible setup instructions." },
    { title:"Data Engineering Intern", company:2, location:"Hyderabad", type:"Internship", salary:216000, experience:0, position:3, skills:["Python","SQL","Pandas","Data Analysis"], description:"Build sample data pipelines and validate transformed datasets using automated checks." }
];

module.exports = {companies,jobs};
