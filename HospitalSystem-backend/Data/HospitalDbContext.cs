using Microsoft.EntityFrameworkCore;
using HospitalSystem.Models;

namespace HospitalSystem.Data
{
    public class HospitalDbContext : DbContext
    {
        public HospitalDbContext(DbContextOptions<HospitalDbContext> options) : base(options) { }

        // Define Tables
        public DbSet<User> Users { get; set; }
        public DbSet<Doctor> Doctors { get; set; }
        public DbSet<Patient> Patients { get; set; }
        public DbSet<Appointment> Appointments { get; set; }
        public DbSet<EMR> EMRs { get; set; }
        public DbSet<Billing> Billings { get; set; }

  protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    // 1. Configure Entity Relationships
    modelBuilder.Entity<Billing>()
        .HasOne(b => b.Appointment)
        .WithOne()
        .HasForeignKey<Billing>(b => b.AppointmentId);

}
    }
}