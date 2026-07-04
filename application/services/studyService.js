const db = require("../config/db");


// Helper function 
// Convert MySQL time string to deciaml hour value 12:30 -> 12.5
function timeToDecimal(timeString) {
    const [hours, minutes] = timeString.split(":").map(Number);
    return hours+ (minutes/60);
}

// Helper Function
// Convert deciaml hour into readable 13.75 -> 13:45
function deciamlToTimeString(decimalTime){
    const hours = Math.floor(decimalTime);
    const minutes = Math.round((decimalTime - hours) * 60);

    const paddedHours = String(hours).padStart(2, "0");
    const paddedMinutes = String(minutes).padStart(2, "0");

    return `${paddedHours}: ${paddedMinutes}`;
}

// find gap of atleast 2 hours and suggest study session
function buildStudySuggestions(userId){
    return new Promise((resolve, reject) => {
        
        // Query this users weekly schedule from DB
        const sql =`
        SELECT 
            course_code,
            course_title,
            day_of_week,
            start_time,
            end_time,
            location
        FROM schedule_plan
        WHERE user_id = ?
        ORDER BY day_of_week, start_time
        `;

        db.query(sql, [userId], (err,rows) =>{
            if(err){
                return reject(err);
            }
                
            const suggestions = [];

            const grouped = {};

            // Group all class meeting by day of the week
            for(const course of rows){
                const day = course.day_of_week;

                if(!grouped[day]){
                    grouped[day] = [];
                }

                grouped[day].push({
                    ...course,
                    startDecimal: timeToDecimal(course.start_time),
                    endDecimal: timeToDecimal(course.end_time)
                });
            }

            // for each day sort by start time
            // compare each class with the next
            // if gap >= 2 hours suggest a 45-minute study block
            for(const day in grouped){
                const dayCourses = grouped[day].sort((a, b) => a.startDecimal - b.startDecimal);

                for(let i = 0; i < dayCourses.length - 1; i++){
                    const current = dayCourses[i];
                    const next = dayCourses[i + 1];

                    const gap = next.startDecimal - current.endDecimal;

                    if(gap >= 2) {
                        suggestions.push({
                            userId,
                            day,
                            gapStart: deciamlToTimeString(current.endDecimal),
                            gapEnd: deciamlToTimeString(next.startDecimal),
                            suggestedStart: deciamlToTimeString(current.endDecimal),
                            suggestedDurationMinutes:45,
                            reason: "2+ hour schedule gap found",
                            betweenCourses: [current.course_code, next.course_code]
                        });
                    }
                }
            }
            resolve(suggestions);

        });
    });
}

module.exports = { buildStudySuggestions };