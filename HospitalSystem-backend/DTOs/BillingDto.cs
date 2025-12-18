using System.ComponentModel.DataAnnotations;

namespace HospitalSystem.DTOs
{
    public class BillingDto
    {
        [Required]
        public int AppointmentId { get; set; }

        [Required]
        public decimal Amount { get; set; }
    }
}