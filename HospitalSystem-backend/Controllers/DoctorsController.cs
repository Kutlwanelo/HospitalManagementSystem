using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HospitalSystem.Data;
using HospitalSystem.Models;

namespace HospitalSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DoctorsController : ControllerBase
    {
        private readonly HospitalDbContext _context;

        public DoctorsController(HospitalDbContext context)
        {
            _context = context;
        }

        // GET: api/Doctors
        // This gives the frontend the list it needs for the dropdown
        [HttpGet]
        public async Task<IActionResult> GetAllDoctors()
        {
            var doctors = await _context.Doctors
                .Include(d => d.User) // need the User table to get the Name
                .Select(d => new 
                {
                    Id = d.Id,
                    Name = d.User.FullName,
                    Specialization = d.Specialization
                })
                .ToListAsync();

            return Ok(doctors);
        }
    }
}