namespace HospitalSystem.Models
{
    public class Doctor
    {
        public int Id { get; set; }
        public required string Specialization { get; set; } // e.g., "Cardiology"

        // Foreign Key to User
        public int UserId { get; set; }
        public User? User { get; set; }

        // Navigation Property
        public List<Appointment> Appointments { get; set; } = new List<Appointment>();
    }
}