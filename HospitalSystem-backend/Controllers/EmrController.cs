using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using HospitalSystem.Data;
using HospitalSystem.Models;
using HospitalSystem.DTOs;

namespace HospitalSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class EmrController : ControllerBase
    {
        private readonly HospitalDbContext _context;

        public EmrController(HospitalDbContext context)
        {
            _context = context;
        }

        // GET: api/Emr
        [HttpGet]
        public async Task<IActionResult> GetRecords()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value!;

            IQueryable<EMR> query = _context.EMRs
                .Include(e => e.Doctor).ThenInclude(d => d.User)
                .Include(e => e.Patient).ThenInclude(p => p.User);

            if (userRole == "Patient")
            {
                query = query.Where(e => e.Patient.UserId == userId);
            }
            // Doctors and Admins can view all (or search by patient - simplified here to all)

            var records = await query.Select(e => new
            {
                e.Id,
                e.DateCreated,
                e.Diagnosis,
                e.Prescription,
                DoctorName = e.Doctor.User.FullName,
                PatientName = e.Patient.User.FullName
            }).ToListAsync();

            return Ok(records);
        }

        // POST: api/Emr
        [HttpPost]
        [Authorize(Roles = "Doctor")] // Only Doctors can add EMRs
        public async Task<IActionResult> AddRecord(EmrDto request)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
            var doctor = await _context.Doctors.FirstOrDefaultAsync(d => d.UserId == userId);
            
            if (doctor == null) return BadRequest("Doctor profile not found.");

            var emr = new EMR
            {
                DateCreated = DateTime.Now,
                Diagnosis = request.Diagnosis,
                Prescription = request.Prescription,
                PatientId = request.PatientId,
                DoctorId = doctor.Id
            };

            _context.EMRs.Add(emr);
            await _context.SaveChangesAsync();

            return Ok("Medical record added successfully.");
        }
    }
}

