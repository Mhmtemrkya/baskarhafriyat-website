using Microsoft.AspNetCore.Mvc;

namespace baskarhafriyat_website.Controllers
{
    [ApiController]
    [Route("api")]
    public class ApiController : ControllerBase
    {
        [HttpGet]
        public IActionResult Get()
        {
            return Ok(new { message = "Hello World" });
        }
    }
}
