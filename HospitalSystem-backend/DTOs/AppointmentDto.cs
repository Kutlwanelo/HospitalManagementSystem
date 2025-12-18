using System.ComponentModel.DataAnnotations;

namespace HospitalSystem.DTOs
{
    public class AppointmentDto
    {
        [Required]
        public DateTime AppointmentDate { get; set; }

        [Required]
        public int DoctorId { get; set; }
        
        // Note: PatientId not needed here because it will be taken
        // automatically from the logged-in user's token.
    }
}