namespace HospitalSystem.Models
{
    public class Billing
    {
        public int Id { get; set; }
        public decimal Amount { get; set; }
        public string PaymentStatus { get; set; } = "Unpaid"; // Unpaid, Paid
        
        // Relationships
        public int AppointmentId { get; set; }
        public Appointment? Appointment { get; set; }
    }
}